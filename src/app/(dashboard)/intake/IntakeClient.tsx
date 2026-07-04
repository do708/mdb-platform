"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search, FileInput } from "lucide-react";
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
import { formatDate, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";
import type { FormStatus } from "@/types";

const INTAKE_TYPES = ["eValue8", "Viewie Media", "M-Cube", "Axians", "General", "Display4All", "Hofcon"] as const;

const createSchema = z.object({
  formType: z.string().min(1, "Type is verplicht"),
  siteName: z.string().min(1, "Locatienaam is verplicht"),
  siteAddress: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
});

type CreateFormData = z.infer<typeof createSchema>;

interface IntakeRow {
  id: string;
  formNumber: string;
  formType: string;
  siteName: string;
  status: FormStatus;
  createdAt: Date;
  completedAt: Date | null;
  createdBy: { id: string; name: string | null };
}

interface IntakeClientProps {
  initialForms: IntakeRow[];
  currentUserId: string;
}

export function IntakeClient({ initialForms }: IntakeClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<FormStatus | "">("");
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
  });

  const filtered = useMemo(() => initialForms.filter((f) => {
    if (search) {
      const q = search.toLowerCase();
      if (!f.formNumber.toLowerCase().includes(q) && !f.siteName.toLowerCase().includes(q)) return false;
    }
    if (typeFilter && f.formType !== typeFilter) return false;
    if (statusFilter && f.status !== statusFilter) return false;
    return true;
  }), [initialForms, search, typeFilter, statusFilter]);

  const createForm = async (data: CreateFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Intakeformulier aangemaakt");
      setShowNew(false);
      reset();
      router.refresh();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const columns: ColumnDef<IntakeRow, unknown>[] = [
    {
      accessorKey: "formNumber",
      header: "Formuliernummer",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-navy-800">{row.original.formNumber}</span>,
    },
    {
      accessorKey: "formType",
      header: "Type",
      cell: ({ row }) => <MDBBadge variant="navy">{row.original.formType}</MDBBadge>,
    },
    {
      accessorKey: "siteName",
      header: "Locatie",
      cell: ({ row }) => <span className="text-sm font-medium text-slate-800">{row.original.siteName}</span>,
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
      accessorKey: "createdBy",
      header: "Aangemaakt door",
      cell: ({ row }) => <span className="text-sm text-slate-600">{row.original.createdBy.name ?? "—"}</span>,
    },
    {
      accessorKey: "createdAt",
      header: "Datum",
      cell: ({ row }) => <span className="text-sm text-slate-400">{formatDate(row.original.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="PLUS Intake"
        description={`${filtered.length} formulieren`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <MDBButton variant="primary" leftIcon={<FileInput />} onClick={() => router.push("/intake/plus")}>
              PLUS Plaatsbepaling
            </MDBButton>
            <MDBButton variant="secondary" leftIcon={<FileInput />} onClick={() => router.push("/intake/plus-oplevering")}>
              PLUS Oplevering
            </MDBButton>
            <MDBButton variant="secondary" leftIcon={<FileInput />} onClick={() => router.push("/intake/evalue8")}>
              eValue8 Oplevering
            </MDBButton>
            <MDBButton variant="ghost" leftIcon={<Plus />} onClick={() => setShowNew(true)}>
              Overig
            </MDBButton>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <MDBInput placeholder="Zoeken..." leftIcon={<Search />} value={search} onChange={(e) => setSearch(e.target.value)} wrapperClassName="w-64" />
        <MDBSelect value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} wrapperClassName="w-44" placeholder="Alle typen">
          {INTAKE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </MDBSelect>
        <MDBSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as FormStatus | "")} wrapperClassName="w-44" placeholder="Alle statussen">
          <option value="DRAFT">Concept</option>
          <option value="IN_PROGRESS">In uitvoering</option>
          <option value="COMPLETED">Voltooid</option>
          <option value="APPROVED">Goedgekeurd</option>
        </MDBSelect>
      </div>

      <MDBTable data={filtered} columns={columns} emptyMessage="Geen intakeformulieren gevonden" />

      <MDBModal
        isOpen={showNew}
        onClose={() => { setShowNew(false); reset(); }}
        title="Nieuw intakeformulier"
        size="md"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(createForm)} isLoading={isSubmitting}>Aanmaken</MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <MDBSelect label="Formuliertype" isRequired error={errors.formType?.message} {...register("formType")} placeholder="Selecteer type...">
            {INTAKE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </MDBSelect>
          <MDBInput label="Locatienaam" isRequired placeholder="Naam van de locatie" error={errors.siteName?.message} {...register("siteName")} />
          <MDBInput label="Adres" placeholder="Straat, stad" {...register("siteAddress")} />
          <div className="grid grid-cols-2 gap-3">
            <MDBInput label="Contactpersoon" {...register("contactName")} />
            <MDBInput label="Telefoon" type="tel" {...register("contactPhone")} />
          </div>
          <MDBTextarea label="Notities" rows={2} {...register("notes")} />
        </form>
      </MDBModal>
    </div>
  );
}

"use client";

import { useState, useMemo, useRef } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search, Euro, Trash2, Camera, X, Image } from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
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
import { formatDate, formatCurrency, STATUS_LABELS, cn } from "@/lib/utils";
import type { ExpenseStatus } from "@/types";
import { useRouter } from "next/navigation";

const EXPENSE_CATEGORIES = ["Reiskosten", "Hotel", "Maaltijd", "Gereedschap", "Materialen", "Parkeren", "Overig"] as const;

const createSchema = z.object({
  description: z.string().min(1, "Omschrijving is verplicht"),
  claimDate: z.string(),
  currency: z.string().default("EUR"),
  notes: z.string().optional(),
  items: z.array(z.object({
    category: z.string().min(1, "Categorie is verplicht"),
    description: z.string().min(1, "Omschrijving is verplicht"),
    amount: z.number().min(0.01, "Bedrag moet groter zijn dan 0"),
    date: z.string(),
    receiptPhoto: z.string().optional(), // base64 foto bonnetje
    notes: z.string().optional(),
  })).min(1, "Voeg minimaal één kostenpost toe"),
});

type CreateExpenseData = z.infer<typeof createSchema>;

interface ExpenseRow {
  id: string;
  claimNumber: string;
  description: string;
  status: ExpenseStatus;
  totalAmount: number;
  currency: string;
  claimDate: Date;
  createdAt: Date;
  createdBy: { id: string; name: string | null };
  items: { id: string; amount: number }[];
}

const STATUS_EXPENSE_COLORS: Record<ExpenseStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  PAID: "bg-emerald-100 text-emerald-700",
};

const STATUS_EXPENSE_LABELS: Record<ExpenseStatus, string> = {
  DRAFT: "Concept",
  SUBMITTED: "Ingediend",
  APPROVED: "Goedgekeurd",
  REJECTED: "Afgewezen",
  PAID: "Uitbetaald",
};

interface ExpensesClientProps {
  initialExpenses: ExpenseRow[];
  canSeeAll: boolean;
  currentUserId: string;
}

// Foto bonnetje per item
function ReceiptPhotoButton({
  value,
  onChange,
}: {
  value?: string;
  onChange: (v: string | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  if (value) {
    return (
      <div className="relative">
        <img
          src={value}
          alt="Bonnetje"
          className="h-8 w-8 rounded object-cover border border-slate-200 cursor-pointer"
          onClick={() => window.open(value, "_blank")}
          title="Klik om te vergroten"
        />
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger-500 text-white"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      </div>
    );
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFile}
      />
      <MDBButton
        variant="secondary"
        size="icon-xs"
        type="button"
        title="Foto bonnetje toevoegen"
        onClick={() => inputRef.current?.click()}
      >
        <Camera className="h-3.5 w-3.5" />
      </MDBButton>
    </>
  );
}

export function ExpensesClient({ initialExpenses, canSeeAll }: ExpensesClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ExpenseStatus | "">("");
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expenses, setExpenses] = useState(initialExpenses);

  const deleteExpense = async (id: string) => {
    if (!confirm("Declaratie verwijderen?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setExpenses(prev => prev.filter(e => e.id !== id));
        toast.success("Declaratie verwijderd");
      } else {
        toast.error("Verwijderen mislukt");
      }
    } catch { toast.error("Verbindingsfout"); }
  };

  const { register, handleSubmit, control, reset, watch, setValue, formState: { errors } } = useForm<CreateExpenseData>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      claimDate: new Date().toISOString().split("T")[0],
      currency: "EUR",
      items: [{ category: "", description: "", amount: 0, date: new Date().toISOString().split("T")[0], receiptPhoto: undefined }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = watch("items");
  const totalAmount = items?.reduce((s, i) => s + (Number(i.amount) || 0), 0) ?? 0;

  const filtered = useMemo(() => expenses.filter((e) => {
    if (search) {
      const q = search.toLowerCase();
      if (!e.description.toLowerCase().includes(q) && !e.claimNumber.toLowerCase().includes(q)) return false;
    }
    if (statusFilter && e.status !== statusFilter) return false;
    return true;
  }), [expenses, search, statusFilter]);

  const createExpense = async (data: CreateExpenseData) => {
    setIsSubmitting(true);
    try {
      const totalAmount = data.items.reduce((s, i) => s + Number(i.amount), 0);
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, totalAmount }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Declaratie aangemaakt");
      setShowNew(false);
      reset();
      router.refresh();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const columns: ColumnDef<ExpenseRow, unknown>[] = [
    {
      accessorKey: "claimNumber",
      header: "Declaratienummer",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-navy-800">{row.original.claimNumber}</span>,
    },
    {
      accessorKey: "description",
      header: "Omschrijving",
      cell: ({ row }) => <span className="text-sm font-medium text-slate-800">{row.original.description}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <MDBBadge className={cn(STATUS_EXPENSE_COLORS[row.original.status])}>
          {STATUS_EXPENSE_LABELS[row.original.status]}
        </MDBBadge>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: "Totaalbedrag",
      cell: ({ row }) => (
        <span className="text-sm font-semibold text-slate-900">
          {formatCurrency(Number(row.original.totalAmount), row.original.currency)}
        </span>
      ),
    },
    {
      accessorKey: "claimDate",
      header: "Datum",
      cell: ({ row }) => <span className="text-sm text-slate-500">{formatDate(row.original.claimDate)}</span>,
    },
    ...(canSeeAll ? [{
      accessorKey: "createdBy" as const,
      header: "Ingediend door",
      cell: ({ row }: { row: { original: ExpenseRow } }) => <span className="text-sm text-slate-600">{row.original.createdBy.name ?? "—"}</span>,
    }] : []),
    {
      id: "delete",
      header: "",
      cell: ({ row }: { row: { original: ExpenseRow } }) => (
        <button
          type="button"
          onClick={() => deleteExpense(row.original.id)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Verwijderen"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Declaraties"
        description={`${filtered.length} declaraties`}
        actions={<MDBButton leftIcon={<Plus />} onClick={() => setShowNew(true)}>Declaratie indienen</MDBButton>}
      />

      <div className="flex flex-wrap gap-3">
        <MDBInput placeholder="Zoeken..." leftIcon={<Search />} value={search} onChange={(e) => setSearch(e.target.value)} wrapperClassName="w-64" />
        <MDBSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as ExpenseStatus | "")} wrapperClassName="w-44" placeholder="Alle statussen">
          <option value="DRAFT">Concept</option>
          <option value="SUBMITTED">Ingediend</option>
          <option value="APPROVED">Goedgekeurd</option>
          <option value="REJECTED">Afgewezen</option>
          <option value="PAID">Uitbetaald</option>
        </MDBSelect>
      </div>

      <MDBTable data={filtered} columns={columns} emptyMessage="Geen declaraties gevonden" />

      <MDBModal
        isOpen={showNew}
        onClose={() => { setShowNew(false); reset(); }}
        title="Declaratie indienen"
        size="lg"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(createExpense)} isLoading={isSubmitting}>Indienen</MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-2 gap-3">
            <MDBInput
              label="Omschrijving"
              isRequired
              placeholder="Bijv. Zakenreis Amsterdam"
              error={errors.description?.message}
              wrapperClassName="col-span-2"
              {...register("description")}
            />
            <MDBInput label="Datum" type="date" {...register("claimDate")} />
            <MDBSelect label="Valuta" {...register("currency")}>
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
            </MDBSelect>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">
                Kostenposten <span className="text-danger-500">*</span>
              </label>
              <MDBButton
                variant="secondary"
                size="xs"
                type="button"
                leftIcon={<Plus />}
                onClick={() => append({ category: "", description: "", amount: 0, date: new Date().toISOString().split("T")[0], receiptPhoto: undefined })}
              >
                Toevoegen
              </MDBButton>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {fields.map((field, index) => (
                <div key={field.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-3">
                      <MDBSelect
                        placeholder="Categorie"
                        {...register(`items.${index}.category`)}
                        className="h-8 text-xs"
                      >
                        {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </MDBSelect>
                    </div>
                    <div className="col-span-4">
                      <MDBInput
                        placeholder="Omschrijving"
                        {...register(`items.${index}.description`)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="col-span-2">
                      <MDBInput
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        leftIcon={<Euro className="h-3 w-3" />}
                        {...register(`items.${index}.amount`, { valueAsNumber: true })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="col-span-2">
                      <MDBInput
                        type="date"
                        {...register(`items.${index}.date`)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      {fields.length > 1 && (
                        <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={() => remove(index)}>
                          <Trash2 className="h-3 w-3" />
                        </MDBButton>
                      )}
                    </div>
                  </div>

                  {/* Foto bonnetje */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Bonnetje:</span>
                    <ReceiptPhotoButton
                      value={items?.[index]?.receiptPhoto}
                      onChange={(v) => setValue(`items.${index}.receiptPhoto`, v)}
                    />
                    {items?.[index]?.receiptPhoto && (
                      <span className="text-xs text-success-600 flex items-center gap-1">
                        <Image className="h-3 w-3" /> Foto toegevoegd
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {errors.items && <p className="mt-1 text-xs text-danger-600">{errors.items.message}</p>}
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-2.5">
            <span className="text-sm font-medium text-slate-700">Totaalbedrag</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(totalAmount)}</span>
          </div>

          <MDBTextarea label="Notities" rows={2} placeholder="Optionele toelichting..." {...register("notes")} />
        </form>
      </MDBModal>
    </div>
  );
}

"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Save, ArrowLeft } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBTextarea, MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSignature } from "@/components/ui/MDBSignature";
import { DynamicFormRenderer } from "@/components/forms/DynamicFormRenderer";
import { HoursTable } from "@/components/workorders/HoursTable";
import { HardwareTable } from "@/components/workorders/HardwareTable";
import { MaterialsTable } from "@/components/workorders/MaterialsTable";
import { PageHeader } from "@/components/layout/TopBar";
import { updateWorkOrderSchema, type UpdateWorkOrderInput } from "@/lib/validations/workorder";
import { formatDateInput } from "@/lib/utils";
import type { CustomerFormSchema } from "@/types";

interface EditWorkOrderFormProps {
  workOrder: {
    id: string;
    orderNumber: string;
    customerId: string;
    status: string;
    priority: string;
    projectName: string;
    projectLocation: string | null;
    projectAddress: string | null;
    projectCity: string | null;
    description: string | null;
    scheduledDate: Date | null;
    contactName: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
    formData: unknown;
    hasExtraWork: boolean;
    extraWorkDescription: string | null;
    clientSignature: string | null;
    engineerSignature: string | null;
    customer: { id: string; code: string; displayName: string; profile: { formSchema: unknown } | null };
    engineers: { userId: string; isPrimary: boolean; user: { id: string; name: string | null } }[];
    hours: { id: string; date: Date; startTime: string | null; endTime: string | null; hoursWorked: number; travelTime: number; kilometers: number; hotel: boolean; notes: string | null; engineerId: string | null }[];
    hardware: { id: string; name: string; brand: string | null; model: string | null; serialNumber: string | null; quantity: number; location: string | null; notes: string | null; isInstalled: boolean; isReplaced: boolean }[];
    materials: { id: string; name: string; articleCode: string | null; quantity: number; unit: string; notes: string | null; fromStock: boolean }[];
  };
  customers: { id: string; code: string; displayName: string; profile: { formSchema: unknown } | null }[];
  engineers: { id: string; name: string | null; email: string; jobTitle: string | null }[];
}

export function EditWorkOrderForm({ workOrder, customers, engineers }: EditWorkOrderFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<UpdateWorkOrderInput>({
    resolver: zodResolver(updateWorkOrderSchema),
    defaultValues: {
      customerId: workOrder.customerId,
      projectName: workOrder.projectName,
      projectLocation: workOrder.projectLocation ?? "",
      projectAddress: workOrder.projectAddress ?? "",
      projectCity: workOrder.projectCity ?? "",
      description: workOrder.description ?? "",
      scheduledDate: workOrder.scheduledDate ? formatDateInput(workOrder.scheduledDate) : "",
      contactName: workOrder.contactName ?? "",
      contactPhone: workOrder.contactPhone ?? "",
      contactEmail: workOrder.contactEmail ?? "",
      priority: workOrder.priority as "LOW" | "NORMAL" | "HIGH" | "URGENT",
      engineerIds: workOrder.engineers.map((e) => e.userId),
      formData: (workOrder.formData as Record<string, unknown>) ?? {},
      hasExtraWork: workOrder.hasExtraWork,
      extraWorkDescription: workOrder.extraWorkDescription ?? "",
      clientSignature: workOrder.clientSignature ?? undefined,
      engineerSignature: workOrder.engineerSignature ?? undefined,
      hours: workOrder.hours.map((h) => ({
        date: formatDateInput(h.date),
        startTime: h.startTime ?? "",
        endTime: h.endTime ?? "",
        hoursWorked: Number(h.hoursWorked),
        travelTime: Number(h.travelTime),
        kilometers: Number(h.kilometers),
        hotel: h.hotel,
        notes: h.notes ?? "",
        engineerId: h.engineerId ?? undefined,
      })),
      hardware: workOrder.hardware.map((hw) => ({
        name: hw.name,
        brand: hw.brand ?? "",
        model: hw.model ?? "",
        serialNumber: hw.serialNumber ?? "",
        quantity: hw.quantity,
        location: hw.location ?? "",
        notes: hw.notes ?? "",
        isInstalled: hw.isInstalled,
        isReplaced: hw.isReplaced,
      })),
      materials: workOrder.materials.map((m) => ({
        name: m.name,
        articleCode: m.articleCode ?? "",
        quantity: Number(m.quantity),
        unit: m.unit,
        notes: m.notes ?? "",
        fromStock: m.fromStock,
      })),
    },
  });

  const hasExtraWork = watch("hasExtraWork");
  const engineerIds = watch("engineerIds");

  const selectedCustomer = customers.find((c) => c.id === workOrder.customerId);
  const formSchema = selectedCustomer?.profile?.formSchema as CustomerFormSchema | undefined;

  const onSubmit = async (data: UpdateWorkOrderInput) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/workorders/${workOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Werkbon opgeslagen");
      router.push(`/workorders/${workOrder.id}`);
      router.refresh();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="flex items-center gap-4">
        <MDBButton variant="ghost" size="icon-sm" type="button" onClick={() => router.push(`/workorders/${workOrder.id}`)}>
          <ArrowLeft className="h-4 w-4" />
        </MDBButton>
        <PageHeader
          title={`Bewerken — ${workOrder.orderNumber}`}
          description={workOrder.customer.displayName}
          actions={
            <MDBButton type="submit" leftIcon={<Save />} isLoading={isSubmitting}>
              Opslaan
            </MDBButton>
          }
        />
      </div>

      {/* General */}
      <MDBCard padding="md">
        <MDBCardHeader title="Algemene informatie" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MDBInput label="Klant" value={workOrder.customer.displayName} disabled />
          <MDBInput label="Projectnaam" isRequired error={errors.projectName?.message} {...register("projectName")} />
          <MDBInput label="Geplande datum" type="date" {...register("scheduledDate")} />
          <MDBInput label="Locatie" {...register("projectLocation")} />
          <MDBInput label="Stad" {...register("projectCity")} />
          <MDBInput label="Adres" wrapperClassName="sm:col-span-2" {...register("projectAddress")} />
          <MDBTextarea label="Omschrijving" rows={3} wrapperClassName="sm:col-span-2" {...register("description")} />
        </div>
      </MDBCard>

      {/* Contact */}
      <MDBCard padding="md">
        <MDBCardHeader title="Contactpersoon ter plaatse" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MDBInput label="Naam" {...register("contactName")} />
          <MDBInput label="Telefoon" type="tel" {...register("contactPhone")} />
          <MDBInput label="E-mail" type="email" {...register("contactEmail")} />
        </div>
      </MDBCard>

      {/* Engineers */}
      <MDBCard padding="md">
        <MDBCardHeader title="Monteur(s)" border />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {engineers.map((eng) => (
            <Controller
              key={eng.id}
              control={control}
              name="engineerIds"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50 has-[:checked]:border-mdb-300 has-[:checked]:bg-mdb-50">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-mdb-600"
                    value={eng.id}
                    checked={(field.value ?? []).includes(eng.id)}
                    onChange={(e) => {
                      const current = field.value ?? [];
                      field.onChange(e.target.checked ? [...current, eng.id] : current.filter((id) => id !== eng.id));
                    }}
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-800">{eng.name ?? eng.email}</div>
                    {eng.jobTitle && <div className="text-xs text-slate-400">{eng.jobTitle}</div>}
                  </div>
                </label>
              )}
            />
          ))}
        </div>
      </MDBCard>

      {/* Dynamic customer form */}
      {formSchema && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-700">
            Klantspecifieke informatie — {workOrder.customer.displayName}
          </h2>
          <DynamicFormRenderer
            schema={formSchema}
            control={control as unknown as Parameters<typeof DynamicFormRenderer>[0]["control"]}
          />
        </div>
      )}

      {/* Tables */}
      <HoursTable control={control as Parameters<typeof HoursTable>[0]["control"]} />
      <HardwareTable control={control as Parameters<typeof HardwareTable>[0]["control"]} />
      <MaterialsTable control={control as Parameters<typeof MaterialsTable>[0]["control"]} />

      {/* Extra work */}
      <MDBCard padding="md">
        <MDBCardHeader title="Meerwerk" border />
        <div className="space-y-4">
          <Controller
            control={control}
            name="hasExtraWork"
            render={({ field }) => (
              <MDBCheckbox
                id="hasExtraWork"
                label="Er is meerwerk uitgevoerd"
                checked={field.value ?? false}
                onChange={field.onChange}
              />
            )}
          />
          {hasExtraWork && (
            <MDBTextarea label="Omschrijving meerwerk" rows={3} {...register("extraWorkDescription")} />
          )}
        </div>
      </MDBCard>

      {/* Signatures */}
      <MDBCard padding="md">
        <MDBCardHeader title="Handtekeningen" border />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Controller
            control={control}
            name="clientSignature"
            render={({ field }) => (
              <MDBSignature label="Handtekening contactpersoon" value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            control={control}
            name="engineerSignature"
            render={({ field }) => (
              <MDBSignature label="Handtekening monteur" value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      </MDBCard>

      <div className="flex items-center justify-end gap-3 pt-2 pb-6">
        <MDBButton variant="secondary" type="button" onClick={() => router.push(`/workorders/${workOrder.id}`)}>
          Annuleren
        </MDBButton>
        <MDBButton type="submit" leftIcon={<Save />} isLoading={isSubmitting}>
          Wijzigingen opslaan
        </MDBButton>
      </div>
    </form>
  );
}

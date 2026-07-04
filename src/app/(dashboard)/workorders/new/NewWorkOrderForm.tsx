"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Save, Send, ChevronDown, ChevronUp, User, Phone, CalendarDays, AlertTriangle
} from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBTextarea, MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSignature } from "@/components/ui/MDBSignature";
import { MDBUpload, type UploadedFile } from "@/components/ui/MDBUpload";
import { DynamicFormRenderer } from "@/components/forms/DynamicFormRenderer";
import { HoursTable } from "@/components/workorders/HoursTable";
import { HardwareTable } from "@/components/workorders/HardwareTable";
import { MaterialsTable } from "@/components/workorders/MaterialsTable";
import { PageHeader } from "@/components/layout/TopBar";
import { createWorkOrderSchema, type CreateWorkOrderInput } from "@/lib/validations/workorder";
import type { CustomerFormSchema } from "@/types";

interface Customer {
  id: string;
  code: string;
  displayName: string;
  profile: { formSchema: unknown; requiresSignature: boolean; requiresPhotos: boolean } | null;
}

interface Engineer {
  id: string;
  name: string | null;
  email: string;
  jobTitle: string | null;
}

interface NewWorkOrderFormProps {
  customers: Customer[];
  engineers: Engineer[];
  currentUserId: string;
}

// Vaste monteursnamen
const FIXED_ENGINEERS = [
  "Michel de Beer",
  "Dominic de Beer",
  "Jordy de Beer",
  "Johan Regterink",
  "Terice Poku",
  "Linda Regterink",
  "Annette de Beer",
  "Danny de Beer",
];

function getTodayDate() {
  if (typeof window === "undefined") return "";
  return new Date().toISOString().split("T")[0];
}

export function NewWorkOrderForm({ customers, engineers, currentUserId }: NewWorkOrderFormProps) {
  const router = useRouter();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraft, setIsDraft] = useState(false);
  const [photos, setPhotos] = useState<UploadedFile[]>([]);
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [showExtraWork, setShowExtraWork] = useState(false);
  const [selectedEngineers, setSelectedEngineers] = useState<string[]>([]);
  const [showAndersInput, setShowAndersInput] = useState(false);
  const [andersValue, setAndersValue] = useState("");

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CreateWorkOrderInput>({
    resolver: zodResolver(createWorkOrderSchema),
    defaultValues: {
      priority: "NORMAL" as const,
      engineerIds: [],
      formData: {},
      hours: [],
      hardware: [],
      materials: [],
      hasExtraWork: false,
      scheduledDate: "",
    },
  });

  // Datum instellen na mount om hydration mismatch te voorkomen
  useEffect(() => {
    setValue("scheduledDate", new Date().toISOString().split("T")[0]);
  }, [setValue]);

  const customerId = watch("customerId");
  const hasExtraWork = watch("hasExtraWork");

  useEffect(() => {
    if (customerId) {
      const c = customers.find((c) => c.id === customerId) ?? null;
      setSelectedCustomer(c);
    } else {
      setSelectedCustomer(null);
    }
  }, [customerId, customers]);

  // Sync monteur selectie naar form (zoek op naam in engineers lijst)
  useEffect(() => {
    const ids: string[] = [];
    for (const name of selectedEngineers) {
      const found = engineers.find((e) => e.name === name);
      if (found) ids.push(found.id);
    }
    setValue("engineerIds", ids.length > 0 ? ids : []);
  }, [selectedEngineers, engineers, setValue]);

  useEffect(() => {
    if (!isDirty) return;
    const interval = setInterval(() => {
      const formData = watch();
      localStorage.setItem("wo_draft", JSON.stringify(formData));
    }, 30_000);
    return () => clearInterval(interval);
  }, [isDirty, watch]);

  const formSchema = selectedCustomer?.profile?.formSchema as CustomerFormSchema | undefined;

  const toggleEngineer = (name: string) => {
    setSelectedEngineers((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const submit = async (data: CreateWorkOrderInput, draft: boolean) => {
    setIsSubmitting(true);
    try {
      // Voeg "Anders" toe aan notities als ingevuld
      const finalData = { ...data, isDraft: draft };
      if (showAndersInput && andersValue) {
        finalData.description = [data.description, `Anders: ${andersValue}`].filter(Boolean).join("\n\n");
      }

      const res = await fetch("/api/workorders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        toast.error(result.error ?? "Er is een fout opgetreden");
        return;
      }
      localStorage.removeItem("wo_draft");
      toast.success(draft ? "Concept opgeslagen" : "Werkbon aangemaakt");
      router.push(`/workorders/${result.data.id}`);
    } catch {
      toast.error("Verbindingsfout. Probeer opnieuw.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit((data) => submit(data, false), (errors) => {
        console.error("Validatie errors:", errors);
        toast.error("Controleer de verplichte velden");
      })}
      className="space-y-6"
      noValidate
    >
      <PageHeader
        title="Nieuwe werkbon"
        actions={
          <div className="flex items-center gap-2">
            <MDBButton
              variant="secondary"
              type="button"
              leftIcon={<Save />}
              isLoading={isDraft && isSubmitting}
              onClick={() => {
                setIsDraft(true);
                handleSubmit((data) => submit(data, true))();
              }}
            >
              Concept opslaan
            </MDBButton>
            <MDBButton
              type="submit"
              leftIcon={<Send />}
              isLoading={!isDraft && isSubmitting}
            >
              Werkbon aanmaken
            </MDBButton>
          </div>
        }
      />

      {/* Algemene informatie */}
      <MDBCard padding="md">
        <MDBCardHeader title="Algemene informatie" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MDBSelect
            id="customerId"
            label="Klant"
            isRequired
            placeholder="Selecteer klant..."
            error={errors.customerId?.message}
            {...register("customerId")}
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </MDBSelect>

          <MDBInput
            id="scheduledDate"
            label="Datum"
            type="date"
            error={errors.scheduledDate?.message}
            {...register("scheduledDate")}
          />

          <MDBInput
            id="projectName"
            label="Projectnaam"
            isRequired
            placeholder="Bijv. Scherminstallatie winkel"
            error={errors.projectName?.message}
            {...register("projectName")}
          />

          <MDBInput
            id="projectCity"
            label="Stad"
            placeholder="Stad"
            {...register("projectCity")}
          />

          <div className="sm:col-span-2">
            <MDBInput
              id="projectAddress"
              label="Adres"
              placeholder="Straat en huisnummer"
              {...register("projectAddress")}
            />
          </div>

          <div className="sm:col-span-2">
            <MDBTextarea
              id="description"
              label="Omschrijving werkzaamheden"
              placeholder="Beschrijf de uit te voeren werkzaamheden..."
              rows={3}
              {...register("description")}
            />
          </div>
        </div>
      </MDBCard>

      {/* Contactpersoon */}
      <MDBCard padding="md">
        <MDBCardHeader title="Contactpersoon ter plaatse" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MDBInput
            id="contactName"
            label="Naam contactpersoon"
            leftIcon={<User />}
            {...register("contactName")}
          />
          <MDBInput
            id="contactPhone"
            label="Telefoonnummer"
            type="tel"
            leftIcon={<Phone />}
            {...register("contactPhone")}
          />
          <MDBInput
            id="contactEmail"
            label="E-mailadres"
            type="email"
            error={errors.contactEmail?.message}
            {...register("contactEmail")}
          />
        </div>
      </MDBCard>

      {/* Monteurs */}
      <MDBCard padding="md">
        <MDBCardHeader
          title="Monteur(s)"
          description="Selecteer de betrokken monteurs"
          border
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FIXED_ENGINEERS.map((name) => (
            <label
              key={name}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-slate-50 ${
                selectedEngineers.includes(name)
                  ? "border-mdb-300 bg-mdb-50"
                  : "border-slate-200"
              }`}
            >
              <input
                type="checkbox"
                className="h-5 w-5 rounded border-slate-300 text-mdb-600 focus:ring-mdb-500"
                checked={selectedEngineers.includes(name)}
                onChange={() => toggleEngineer(name)}
              />
              <span className="text-sm font-medium text-slate-800">{name}</span>
            </label>
          ))}

          {/* Anders optie */}
          <label
            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-slate-50 ${
              showAndersInput ? "border-mdb-300 bg-mdb-50" : "border-slate-200"
            }`}
          >
            <input
              type="checkbox"
              className="h-5 w-5 rounded border-slate-300 text-mdb-600 focus:ring-mdb-500"
              checked={showAndersInput}
              onChange={(e) => setShowAndersInput(e.target.checked)}
            />
            <span className="text-sm font-medium text-slate-800">Anders</span>
          </label>
        </div>

        {showAndersInput && (
          <div className="mt-3">
            <MDBInput
              placeholder="Naam monteur..."
              value={andersValue}
              onChange={(e) => setAndersValue(e.target.value)}
              label="Naam"
            />
          </div>
        )}

        {errors.engineerIds && (
          <p className="mt-2 text-xs text-danger-600">{errors.engineerIds.message}</p>
        )}
      </MDBCard>

      {/* Klantspecifiek formulier */}
      {formSchema && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-700">
            Klantspecifieke informatie — {selectedCustomer?.displayName}
          </h2>
          <DynamicFormRenderer
            schema={formSchema}
            control={control as unknown as Parameters<typeof DynamicFormRenderer>[0]["control"]}
          />
        </div>
      )}

      {/* Uren */}
      <HoursTable control={control} />

      {/* Hardware */}
      <HardwareTable control={control} />

      {/* Materialen */}
      <MaterialsTable control={control} />

      {/* Foto's */}
      <MDBCard padding="md">
        <MDBCardHeader title="Foto's" description="Voeg foto's toe met een optionele beschrijving" border />
        <MDBUpload
          accept="image/*"
          value={photos}
          onChange={setPhotos}
          label="Foto's uploaden"
          hint="JPG, PNG, HEIC · Max 25MB per foto · Klik op het potloodje voor een beschrijving"
          showCaptions
        />
      </MDBCard>

      {/* Bijlagen */}
      <MDBCard padding="md">
        <MDBCardHeader title="Bijlagen" description="Documenten, tekeningen en andere bestanden" border />
        <MDBUpload
          accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.zip"
          value={attachments}
          onChange={setAttachments}
          label="Bestanden uploaden"
          hint="PDF, Word, Excel, DWG · Max 25MB"
        />
      </MDBCard>

      {/* Meerwerk */}
      <MDBCard padding="md">
        <div className="flex items-center justify-between">
          <MDBCardHeader
            title="Meerwerk"
            description="Werkzaamheden buiten de oorspronkelijke opdracht"
          />
          <MDBButton
            variant="ghost"
            size="sm"
            type="button"
            rightIcon={showExtraWork ? <ChevronUp /> : <ChevronDown />}
            onClick={() => setShowExtraWork((v) => !v)}
          >
            {showExtraWork ? "Inklappen" : "Uitklappen"}
          </MDBButton>
        </div>

        {showExtraWork && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            <Controller
              control={control}
              name="hasExtraWork"
              render={({ field }) => (
                <MDBCheckbox
                  id="hasExtraWork"
                  label="Er is meerwerk uitgevoerd"
                  description="Vink aan als er aanvullende werkzaamheden zijn verricht"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {hasExtraWork && (
              <div className="rounded-lg border border-warning-200 bg-warning-50 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-warning-600 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-warning-800">Meerwerk registreren</p>
                    <p className="text-xs text-warning-600 mt-1">
                      Meerwerk vereist goedkeuring van de klant. Zorg voor schriftelijke bevestiging.
                    </p>
                  </div>
                </div>
                <MDBTextarea
                  wrapperClassName="mt-3"
                  label="Omschrijving meerwerk"
                  isRequired
                  placeholder="Beschrijf de aanvullende werkzaamheden..."
                  rows={3}
                  {...register("extraWorkDescription")}
                />
              </div>
            )}
          </div>
        )}
      </MDBCard>

      {/* Handtekening */}
      {selectedCustomer?.profile?.requiresSignature !== false && (
        <MDBCard padding="md">
          <MDBCardHeader
            title="Handtekening"
            description="Handtekening contactpersoon ter bevestiging"
            border
          />
          <div className="space-y-3">
            {watch("contactName") && (
              <p className="text-sm font-semibold text-slate-700">{watch("contactName")}</p>
            )}
            <Controller
              control={control}
              name="clientSignature"
              render={({ field }) => (
                <MDBSignature
                  label={watch("contactName") ? `Handtekening ${watch("contactName")}` : "Handtekening contactpersoon"}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </MDBCard>
      )}

      {/* Submit knoppen */}
      <div className="flex items-center justify-end gap-3 pt-2 pb-6">
        <MDBButton
          variant="secondary"
          type="button"
          onClick={() => router.push("/workorders")}
        >
          Annuleren
        </MDBButton>
        <MDBButton
          variant="secondary"
          type="button"
          leftIcon={<Save />}
          isLoading={isDraft && isSubmitting}
          onClick={() => {
            setIsDraft(true);
            handleSubmit((data) => submit(data, true))();
          }}
        >
          Concept opslaan
        </MDBButton>
        <MDBButton
          type="submit"
          leftIcon={<Send />}
          isLoading={!isDraft && isSubmitting}
        >
          Werkbon aanmaken
        </MDBButton>
      </div>
    </form>
  );
}

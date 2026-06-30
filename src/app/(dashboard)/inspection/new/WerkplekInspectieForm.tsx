"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Send, Camera, X } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBTextarea } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSignature } from "@/components/ui/MDBSignature";
import { PageHeader } from "@/components/layout/TopBar";
import { MONTEURS } from "@/lib/utils/plus-data";

// ── Types ─────────────────────────────────────────────────────
type JaNeeNvt = "ja" | "nee" | "nvt" | "";

const vraagSchema = z.object({
  antwoord: z.enum(["ja", "nee", "nvt", ""]).default(""),
});

const schema = z.object({
  // Projectgegevens
  projectnaam: z.string().min(1, "Projectnaam is verplicht"),
  projectnummer: z.string().optional(),
  adres: z.string().optional(),
  inspectiedatum: z.string().min(1),
  inspectieBij: z.string().optional(),
  inspectiedoor: z.string().optional(),
  fotoLocatie: z.string().optional(),

  // Organisatie & Personeel
  org_vca: vraagSchema,
  org_toolboxen: vraagSchema,
  org_communicatie: vraagSchema,
  org_opmerkingen: z.string().optional(),
  org_foto: z.string().optional(),

  // Veiligheid
  veil_lmra: vraagSchema,
  veil_pbm_gebruik: vraagSchema,
  veil_pbm_staat: vraagSchema,
  veil_afzetting: vraagSchema,
  veil_spanningsloos: vraagSchema,
  veil_brandblusser: vraagSchema,
  veil_brandblusser_keuring: vraagSchema,
  veil_ehbo: vraagSchema,
  veil_ehbo_keuring: vraagSchema,
  veil_calamiteiten: vraagSchema,
  veil_ongevallen: vraagSchema,
  veil_gemeld: vraagSchema,
  veil_opmerkingen: z.string().optional(),
  veil_foto: z.string().optional(),

  // Kwaliteit uitvoering
  kwal_werkplek_schoon: vraagSchema,
  kwal_auto_schoon: vraagSchema,
  kwal_materialen: vraagSchema,
  kwal_schades: vraagSchema,
  kwal_opmerkingen: z.string().optional(),
  kwal_foto: z.string().optional(),

  // Klant & Omgeving
  klant_ingelicht: vraagSchema,
  klant_route: vraagSchema,
  klant_toegang: vraagSchema,
  klant_instructies: vraagSchema,
  klant_opgeruimd: vraagSchema,
  klant_afval: vraagSchema,
  klant_opmerkingen: z.string().optional(),
  klant_foto: z.string().optional(),

  // Materiaal & Middelen
  mat_handgereedschap: vraagSchema,
  mat_juist_gereedschap: vraagSchema,
  mat_kabels: vraagSchema,
  mat_kabels_keuring: vraagSchema,
  mat_ladders: vraagSchema,
  mat_ladders_keuring: vraagSchema,
  mat_auto_schadevrij: vraagSchema,
  mat_banden: vraagSchema,
  mat_opmerkingen: z.string().optional(),
  mat_foto: z.string().optional(),

  // Eindoordeel
  eindoordeel: z.enum(["ok", "verbeterpunten", "nok", ""]).default(""),
  verbeterpunten: z.string().optional(),
  eindopmerkingen: z.string().optional(),

  // Handtekeningen
  handtekeningInspecteur: z.string().optional(),
  handtekeningBij: z.string().optional(),

  // Foto's
  fotos: z.array(z.object({ foto: z.string(), beschrijving: z.string().optional() })).default([]),
});

type FormData = z.infer<typeof schema>;

// ── Ja/Nee/N.v.t. toggle component ───────────────────────────
function JaNeeToggle({
  value,
  onChange,
  disabled,
}: {
  value: JaNeeNvt;
  onChange: (v: JaNeeNvt) => void;
  disabled?: boolean;
}) {
  const opties: { key: JaNeeNvt; label: string; activeClass: string }[] = [
    { key: "ja", label: "Ja", activeClass: "bg-green-500 text-white border-green-500" },
    { key: "nee", label: "Nee", activeClass: "bg-red-500 text-white border-red-500" },
    { key: "nvt", label: "n.v.t.", activeClass: "bg-slate-400 text-white border-slate-400" },
  ];

  return (
    <div className="flex items-center gap-1">
      {opties.map((opt) => (
        <button
          key={opt.key}
          type="button"
          disabled={disabled}
          onClick={() => onChange(value === opt.key ? "" : opt.key)}
          className={`rounded-md border px-3 py-1 text-sm font-medium transition-all ${
            value === opt.key
              ? opt.activeClass
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ── Inspectie vraag rij ───────────────────────────────────────
function InspectieVraag({
  vraag,
  name,
  control,
}: {
  vraag: string;
  name: any;
  control: any;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0">
      <p className="text-sm text-slate-700 flex-1">{vraag}</p>
      <Controller
        control={control}
        name={`${name}.antwoord`}
        render={({ field }) => (
          <JaNeeToggle value={field.value as JaNeeNvt} onChange={field.onChange} />
        )}
      />
    </div>
  );
}

// ── Foto knop ─────────────────────────────────────────────────
function FotoKnop({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => onChange(r.result as string); r.readAsDataURL(f); e.target.value = "";
  };
  return (
    <div className="mt-3">
      <p className="text-xs font-medium text-slate-500 mb-1.5">Foto:</p>
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="h-32 w-48 rounded-lg object-cover border border-slate-200 cursor-pointer" onClick={() => window.open(value, "_blank")} />
          <button type="button" onClick={() => onChange(undefined)} className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-danger-500 text-white shadow">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <>
          <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
          <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 hover:border-mdb-300 hover:text-mdb-600 transition-colors">
            <Camera className="h-4 w-4" />Foto toevoegen
          </button>
        </>
      )}
    </div>
  );
}

// ── Sectie wrapper ────────────────────────────────────────────
function InspectieSectie({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-4 py-2.5">
        <h3 className="text-sm font-bold text-white">{titel}</h3>
      </div>
      <div className="bg-white px-4 py-2">
        {children}
      </div>
    </div>
  );
}

// ── Hoofd formulier ───────────────────────────────────────────
export function WerkplekInspectieForm({ currentUserName }: { currentUserName: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const defaultVraag = { antwoord: "" as const };

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      inspectiedatum: today,
      inspectiedoor: currentUserName,
      org_vca: defaultVraag, org_toolboxen: defaultVraag, org_communicatie: defaultVraag,
      veil_lmra: defaultVraag, veil_pbm_gebruik: defaultVraag, veil_pbm_staat: defaultVraag,
      veil_afzetting: defaultVraag, veil_spanningsloos: defaultVraag, veil_brandblusser: defaultVraag,
      veil_brandblusser_keuring: defaultVraag, veil_ehbo: defaultVraag, veil_ehbo_keuring: defaultVraag,
      veil_calamiteiten: defaultVraag, veil_ongevallen: defaultVraag, veil_gemeld: defaultVraag,
      kwal_werkplek_schoon: defaultVraag, kwal_auto_schoon: defaultVraag, kwal_materialen: defaultVraag, kwal_schades: defaultVraag,
      klant_ingelicht: defaultVraag, klant_route: defaultVraag, klant_toegang: defaultVraag,
      klant_instructies: defaultVraag, klant_opgeruimd: defaultVraag, klant_afval: defaultVraag,
      mat_handgereedschap: defaultVraag, mat_juist_gereedschap: defaultVraag, mat_kabels: defaultVraag,
      mat_kabels_keuring: defaultVraag, mat_ladders: defaultVraag, mat_ladders_keuring: defaultVraag,
      mat_auto_schadevrij: defaultVraag, mat_banden: defaultVraag,
      eindoordeel: "",
      fotos: [],
    },
  });

  const eindoordeel = watch("eindoordeel");

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/inspection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: data.projectnaam,
          department: data.projectnummer,
          inspectorName: data.inspectiedoor,
          inspectionDate: data.inspectiedatum,
          riskLevel: data.eindoordeel === "nok" ? "HIGH" : data.eindoordeel === "verbeterpunten" ? "MEDIUM" : "LOW",
          formData: data,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout bij opslaan"); return; }
      toast.success("Werkplekinspectie opgeslagen");
      router.push("/inspection");
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl" noValidate>
      <PageHeader
        title="Werkplekinspectie"
        description="MDB Networks — Werkplekinspectie formulier"
        actions={<MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Inspectie opslaan</MDBButton>}
      />

      {/* ── Projectgegevens ── */}
      <MDBCard padding="md">
        <MDBCardHeader title="Projectgegevens" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MDBInput label="Projectnaam" isRequired placeholder="Bijv. TSS ROCvA MBO College Zuid" error={errors.projectnaam?.message} {...register("projectnaam")} />
          <MDBInput label="Projectnummer" placeholder="Bijv. 250539" {...register("projectnummer")} />
          <div className="sm:col-span-2">
            <MDBInput label="Adres" placeholder="Straat, postcode, stad" {...register("adres")} />
          </div>
          <MDBInput label="Inspectiedatum" type="date" isRequired {...register("inspectiedatum")} />
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Inspectie bij</label>
            <select {...register("inspectieBij")} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
              <option value="">Selecteer monteur...</option>
              {MONTEURS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Inspectie door</label>
            <select {...register("inspectiedoor")} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
              <option value="">Selecteer monteur...</option>
              {MONTEURS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <Controller control={control} name="fotoLocatie" render={({ field }) => <FotoKnop label="Foto locatie" value={field.value} onChange={field.onChange} />} />
        </div>
      </MDBCard>

      {/* ── Organisatie & Personeel ── */}
      <InspectieSectie titel="Organisatie & Personeel">
        <InspectieVraag vraag="Heeft de medewerker zijn/haar VCA?" name="org_vca" control={control} />
        <InspectieVraag vraag="Heeft de medewerker alle geplande toolboxen bijgewoond?" name="org_toolboxen" control={control} />
        <InspectieVraag vraag="Vindt er voldoende communicatie plaats tussen de leidinggevende en de medewerker?" name="org_communicatie" control={control} />
        <MDBTextarea label="Opmerkingen" rows={2} placeholder="Optioneel..." {...register("org_opmerkingen")} wrapperClassName="mt-2" />
        <Controller control={control} name="org_foto" render={({ field }) => <FotoKnop label="Foto" value={field.value} onChange={field.onChange} />} />
      </InspectieSectie>

      {/* ── Veiligheid ── */}
      <InspectieSectie titel="Veiligheid">
        <InspectieVraag vraag="Is er een LMRA uitgevoerd?" name="veil_lmra" control={control} />
        <InspectieVraag vraag="Worden PBM's juist gebruikt?" name="veil_pbm_gebruik" control={control} />
        <InspectieVraag vraag="Zijn de PBM's in goede staat?" name="veil_pbm_staat" control={control} />
        <InspectieVraag vraag="Is de afzetting van de werklocatie effectief?" name="veil_afzetting" control={control} />
        <InspectieVraag vraag="Wordt er spanningsloos gewerkt?" name="veil_spanningsloos" control={control} />
        <InspectieVraag vraag="Zijn er brandblusmiddelen aanwezig?" name="veil_brandblusser" control={control} />
        <InspectieVraag vraag="Zijn deze nog goed gekeurd?" name="veil_brandblusser_keuring" control={control} />
        <InspectieVraag vraag="Zijn er EHBO middelen aanwezig?" name="veil_ehbo" control={control} />
        <InspectieVraag vraag="Zijn deze nog goed gekeurd?" name="veil_ehbo_keuring" control={control} />
        <InspectieVraag vraag="Weet de medewerker hoe te handelen bij calamiteiten?" name="veil_calamiteiten" control={control} />
        <InspectieVraag vraag="Zijn er (bijna) ongevallen geweest?" name="veil_ongevallen" control={control} />
        <InspectieVraag vraag="Is dit gemeld?" name="veil_gemeld" control={control} />
        <MDBTextarea label="Opmerkingen" rows={2} placeholder="Optioneel..." {...register("veil_opmerkingen")} wrapperClassName="mt-2" />
        <Controller control={control} name="veil_foto" render={({ field }) => <FotoKnop label="Foto" value={field.value} onChange={field.onChange} />} />
      </InspectieSectie>

      {/* ── Kwaliteit uitvoering ── */}
      <InspectieSectie titel="Kwaliteit uitvoering">
        <InspectieVraag vraag="Is de werkplek schoon, ordelijk en hygiënisch?" name="kwal_werkplek_schoon" control={control} />
        <InspectieVraag vraag="Is de bedrijfsauto schoon, ordelijk en hygiënisch?" name="kwal_auto_schoon" control={control} />
        <InspectieVraag vraag="Worden de juiste materielen/gereedschappen gebruikt volgens de voorschriften van de fabrikant?" name="kwal_materialen" control={control} />
        <InspectieVraag vraag="Zijn er schades veroorzaakt?" name="kwal_schades" control={control} />
        <MDBTextarea label="Opmerkingen" rows={2} placeholder="Optioneel..." {...register("kwal_opmerkingen")} wrapperClassName="mt-2" />
        <Controller control={control} name="kwal_foto" render={({ field }) => <FotoKnop label="Foto" value={field.value} onChange={field.onChange} />} />
      </InspectieSectie>

      {/* ── Klant & Omgeving ── */}
      <InspectieSectie titel="Klant & Omgeving">
        <InspectieVraag vraag="Is de opdrachtgever/bewoner ingelicht over de werkzaamheden?" name="klant_ingelicht" control={control} />
        <InspectieVraag vraag="Is de route en toegang naar de werkplek veilig?" name="klant_route" control={control} />
        <InspectieVraag vraag="Is de toegang voor omstanders vrij gehouden?" name="klant_toegang" control={control} />
        <InspectieVraag vraag="Kent de medewerker de klantspecifieke veiligheidsinstructies? (alarmering/ontruiming)?" name="klant_instructies" control={control} />
        <InspectieVraag vraag="Is de werkplek opgeruimd achtergelaten?" name="klant_opgeruimd" control={control} />
        <InspectieVraag vraag="Is het afval gescheiden ingezameld en afgevoerd?" name="klant_afval" control={control} />
        <MDBTextarea label="Opmerkingen" rows={2} placeholder="Optioneel..." {...register("klant_opmerkingen")} wrapperClassName="mt-2" />
        <Controller control={control} name="klant_foto" render={({ field }) => <FotoKnop label="Foto" value={field.value} onChange={field.onChange} />} />
      </InspectieSectie>

      {/* ── Materiaal & Middelen ── */}
      <InspectieSectie titel="Materiaal & Middelen">
        <InspectieVraag vraag="Is het handgereedschap in orde en onbeschadigd?" name="mat_handgereedschap" control={control} />
        <InspectieVraag vraag="Wordt het juiste gereedschap gebruikt?" name="mat_juist_gereedschap" control={control} />
        <InspectieVraag vraag="Zijn kabels, snoeren en haspels in orde?" name="mat_kabels" control={control} />
        <InspectieVraag vraag="Zijn deze gekeurd?" name="mat_kabels_keuring" control={control} />
        <InspectieVraag vraag="Zijn de aanwezige ladders in orde?" name="mat_ladders" control={control} />
        <InspectieVraag vraag="Zijn deze gekeurd?" name="mat_ladders_keuring" control={control} />
        <InspectieVraag vraag="Is de bedrijfsauto schadevrij?" name="mat_auto_schadevrij" control={control} />
        <InspectieVraag vraag="Zijn de banden van de bedrijfsauto in orde (genoeg profiel aanwezig, min. 1,6 millimeter)?" name="mat_banden" control={control} />
        <MDBTextarea label="Opmerkingen" rows={2} placeholder="Optioneel..." {...register("mat_opmerkingen")} wrapperClassName="mt-2" />
        <Controller control={control} name="mat_foto" render={({ field }) => <FotoKnop label="Foto" value={field.value} onChange={field.onChange} />} />
      </InspectieSectie>

      {/* ── Eindoordeel ── */}
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-4 py-2.5">
          <h3 className="text-sm font-bold text-white">Eindoordeel</h3>
        </div>
        <div className="bg-white p-4 space-y-4">
          <Controller
            control={control}
            name="eindoordeel"
            render={({ field }) => (
              <div className="flex items-center gap-3 flex-wrap">
                {[
                  { key: "ok", label: "OK", cls: "bg-green-500 text-white border-green-500" },
                  { key: "verbeterpunten", label: "Verbeter punten besproken", cls: "bg-yellow-500 text-white border-yellow-500" },
                  { key: "nok", label: "NOK", cls: "bg-red-500 text-white border-red-500" },
                ].map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => field.onChange(field.value === opt.key ? "" : opt.key)}
                    className={`rounded-lg border px-5 py-2 text-sm font-semibold transition-all ${
                      field.value === opt.key ? opt.cls : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          />
          <MDBTextarea label="Verbeterpunten" rows={2} placeholder="Beschrijf eventuele verbeterpunten..." {...register("verbeterpunten")} />
          <MDBTextarea label="Opmerkingen" rows={2} placeholder="Aanvullende opmerkingen..." {...register("eindopmerkingen")} />
        </div>
      </div>

      {/* ── Handtekeningen ── */}
      <MDBCard padding="md">
        <MDBCardHeader title="Handtekeningen" border />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">
              {watch("inspectiedoor") || "Inspecteur"}
            </p>
            <Controller control={control} name="handtekeningInspecteur"
              render={({ field }) => <MDBSignature label="Handtekening inspecteur" value={field.value} onChange={field.onChange} />} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">
              {watch("inspectieBij") || "Medewerker ter plaatse"}
            </p>
            <Controller control={control} name="handtekeningBij"
              render={({ field }) => <MDBSignature label="Handtekening medewerker" value={field.value} onChange={field.onChange} />} />
          </div>
        </div>
      </MDBCard>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 pb-6">
        <MDBButton variant="secondary" type="button" onClick={() => router.push("/inspection")}>Annuleren</MDBButton>
        <MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Inspectie opslaan</MDBButton>
      </div>
    </form>
  );
}

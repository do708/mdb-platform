"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Plus, Trash2, Send, Camera, X, Monitor, ChevronDown, ChevronUp } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBTextarea } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSignature } from "@/components/ui/MDBSignature";
import { PageHeader } from "@/components/layout/TopBar";
import { MONTEURS, PLUS_SCHERMLOCATIES } from "@/lib/utils/plus-data";

const screenSchema = z.object({
  locatie: z.string().min(1, "Schermlocatie is verplicht"),
  bestaandeSituatie: z.enum(["Bestaand scherm", "Geen scherm", "Nieuw scherm"]).default("Bestaand scherm"),
  orientatie: z.enum(["Landscape", "Portrait", "Portrait (kassa)"]).default("Landscape"),
  formaat: z.string().default(""),
  nieuweSituatie: z.string().default(""),
  nieuweBeugel: z.enum(["Ja", "Nee", "Niet van toepassing"]).default("Nee"),
  demontage: z.enum(["Ja", "Nee", "Niet van toepassing"]).default("Niet van toepassing"),
  afvoer: z.enum(["Ja", "Nee", "Niet van toepassing"]).default("Niet van toepassing"),
  meerwerk: z.string().default("Geen meerwerk"),
  stroomAanwezig: z.enum(["Ja", "Nee", "Onbekend"]).default("Ja"),
  netwerkAanwezig: z.enum(["Ja", "Nee", "Onbekend"]).default("Ja"),
  opmerkingen: z.string().optional(),
  fotoStroom: z.string().optional(),
  fotoNetwerk: z.string().optional(),
  fotoScherm: z.string().optional(),
});

const schema = z.object({
  winkelnummer: z.string().min(1, "Winkelnummer is verplicht"),
  winkelnaam: z.string().min(1, "Winkelnaam is verplicht"),
  adres: z.string().min(1, "Adres is verplicht"),
  locatieObject: z.enum(["Indoor", "Outdoor", "Indoor & Outdoor"]).default("Indoor"),
  intakeUitgevoerdDoor: z.array(z.string()).min(1, "Selecteer minimaal één monteur"),
  datumIntake: z.string().min(1),
  contactpersoon: z.string().optional(),
  fotoEntree: z.string().optional(),
  schermen: z.array(screenSchema).min(1, "Voeg minimaal één scherm toe"),
  fotoPlattegrond: z.string().optional(),
  aantalEtalage: z.string().optional(),
  aantalTourniquet: z.string().optional(),
  aantalIndoor: z.string().optional(),
  handtekeningKlant: z.string().optional(),
  handtekeningNaam: z.string().optional(),
  handtekeningDatum: z.string().optional(),
});

type PLUSIntakeData = z.infer<typeof schema>;

function FotoKnop({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-slate-600">{label}</p>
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
          <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 hover:border-mdb-300 hover:bg-mdb-50 hover:text-mdb-600 transition-colors">
            <Camera className="h-4 w-4" />Foto toevoegen
          </button>
        </>
      )}
    </div>
  );
}

function SchermSectie({ index, control, register, onRemove, watch, setValue }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const locatie = watch(`schermen.${index}.locatie`);
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4 text-mdb-600" />
          <span className="text-sm font-semibold text-slate-800">{locatie || `Scherm ${index + 1}`}</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCollapsed(v => !v)} className="text-slate-400 hover:text-slate-600">
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
          <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={onRemove}>
            <Trash2 className="h-3.5 w-3.5" />
          </MDBButton>
        </div>
      </div>
      {!collapsed && (
        <div className="p-5 space-y-5">
          {/* Schermlocatie als pulldown */}
          <MDBSelect label="Schermlocatie" isRequired {...register(`schermen.${index}.locatie`)} placeholder="Selecteer locatie...">
            {PLUS_SCHERMLOCATIES.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </MDBSelect>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MDBSelect label="Bestaande situatie" {...register(`schermen.${index}.bestaandeSituatie`)}>
              <option value="Bestaand scherm">Bestaand scherm</option>
              <option value="Geen scherm">Geen scherm</option>
              <option value="Nieuw scherm">Nieuw scherm</option>
            </MDBSelect>
            <MDBSelect label="Oriëntatie" {...register(`schermen.${index}.orientatie`)}>
              <option value="Landscape">Landscape</option>
              <option value="Portrait">Portrait</option>
              <option value="Portrait (kassa)">Portrait (kassa)</option>
            </MDBSelect>
            <MDBInput label="Formaat scherm" placeholder="Bijv. 43 inch, Anders" {...register(`schermen.${index}.formaat`)} />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Nieuwe situatie</label>
            <select {...register(`schermen.${index}.nieuweSituatie`)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
              <option value="">Selecteer...</option>
              <option value="Geen scherm gewenst">Geen scherm gewenst</option>
              <option value="Nieuw scherm monteren — 50&quot; Landscape">Nieuw scherm monteren — 50" Landscape</option>
              <option value="Nieuw scherm monteren — 55&quot; Landscape">Nieuw scherm monteren — 55" Landscape</option>
              <option value="Nieuw scherm monteren — 65&quot; Landscape">Nieuw scherm monteren — 65" Landscape</option>
              <option value="Nieuw scherm monteren — 43&quot; Portrait">Nieuw scherm monteren — 43" Portrait</option>
              <option value="Nieuw scherm monteren — 50&quot; Portrait">Nieuw scherm monteren — 50" Portrait</option>
              <option value="Speler achter bestaand scherm plaatsen">Speler achter bestaand scherm plaatsen</option>
              <option value="Speler + nieuw scherm monteren">Speler + nieuw scherm monteren</option>
              <option value="Anders">Anders (zie opmerkingen)</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MDBSelect label="Nieuwe beugel nodig?" {...register(`schermen.${index}.nieuweBeugel`)}>
              <option value="Ja">Ja</option><option value="Nee">Nee</option><option value="Niet van toepassing">Niet van toepassing</option>
            </MDBSelect>
            <MDBSelect label="Demontage gewenst?" {...register(`schermen.${index}.demontage`)}>
              <option value="Ja">Ja</option><option value="Nee">Nee</option><option value="Niet van toepassing">Niet van toepassing</option>
            </MDBSelect>
            <MDBSelect label="Afvoer bestaand scherm?" {...register(`schermen.${index}.afvoer`)}>
              <option value="Ja">Ja</option><option value="Nee">Nee</option><option value="Niet van toepassing">Niet van toepassing</option>
            </MDBSelect>
          </div>
          <MDBInput label="Meerwerk boven standaardkosten?" placeholder="Bijv. Geen meerwerk" {...register(`schermen.${index}.meerwerk`)} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <MDBSelect label="Stroom aanwezig?" {...register(`schermen.${index}.stroomAanwezig`)}>
                <option value="Ja">Ja</option><option value="Nee">Nee</option><option value="Onbekend">Onbekend</option>
              </MDBSelect>
              <Controller control={control} name={`schermen.${index}.fotoStroom`} render={({ field }) => <FotoKnop label="Foto stroom" value={field.value} onChange={field.onChange} />} />
            </div>
            <div className="space-y-3">
              <MDBSelect label="Netwerk aanwezig?" {...register(`schermen.${index}.netwerkAanwezig`)}>
                <option value="Ja">Ja</option><option value="Nee">Nee</option><option value="Onbekend">Onbekend</option>
              </MDBSelect>
              <Controller control={control} name={`schermen.${index}.fotoNetwerk`} render={({ field }) => <FotoKnop label="Foto netwerk" value={field.value} onChange={field.onChange} />} />
            </div>
          </div>
          <MDBTextarea label="Opmerkingen" placeholder="Optionele opmerkingen..." rows={2} {...register(`schermen.${index}.opmerkingen`)} />
          <Controller control={control} name={`schermen.${index}.fotoScherm`} render={({ field }) => <FotoKnop label="Foto scherm (overzichtsfoto)" value={field.value} onChange={field.onChange} />} />
        </div>
      )}
    </div>
  );
}

export function PLUSIntakeForm({ currentUserName }: { currentUserName: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<PLUSIntakeData>({
    resolver: zodResolver(schema),
    defaultValues: {
      datumIntake: today,
      intakeUitgevoerdDoor: [],
      locatieObject: "Indoor",
      schermen: [],
      handtekeningDatum: today,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "schermen" });
  const selectedMonteurs = watch("intakeUitgevoerdDoor") ?? [];

  const toggleMonteur = (naam: string) => {
    const current = selectedMonteurs;
    setValue("intakeUitgevoerdDoor", current.includes(naam) ? current.filter(n => n !== naam) : [...current, naam]);
  };

  const addScherm = () => append({
    locatie: "", bestaandeSituatie: "Bestaand scherm", orientatie: "Landscape",
    formaat: "", nieuweSituatie: "",
    nieuweBeugel: "Nee", demontage: "Niet van toepassing", afvoer: "Niet van toepassing",
    meerwerk: "Geen meerwerk", stroomAanwezig: "Ja", netwerkAanwezig: "Ja",
  });

  const onSubmit = async (data: PLUSIntakeData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: "PLUS Intake", siteName: `${data.winkelnummer} - ${data.winkelnaam}`, siteAddress: data.adres, formData: data }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("PLUS Intake opgeslagen");
      router.push("/intake");
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl" noValidate>
      <PageHeader
        title="PLUS Intake — Plaatsbepalingen"
        description="Intake formulier voor schermplaatsbepalingen bij PLUS supermarkten"
        actions={<MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Intake opslaan</MDBButton>}
      />

      {/* Intake gegevens */}
      <MDBCard padding="md">
        <MDBCardHeader title="Intake gegevens" border />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MDBInput label="Winkelnummer" isRequired placeholder="Bijv. 954" error={errors.winkelnummer?.message} {...register("winkelnummer")} />
          <MDBInput label="Winkelnaam" isRequired placeholder="Bijv. Plus Leersum" error={errors.winkelnaam?.message} {...register("winkelnaam")} />
          <div className="sm:col-span-2">
            <MDBInput label="Adres" isRequired placeholder="Straat, huisnummer, postcode, stad" error={errors.adres?.message} {...register("adres")} />
          </div>
          <MDBSelect label="Locatie object" {...register("locatieObject")}>
            <option value="Indoor">Indoor</option>
            <option value="Outdoor">Outdoor</option>
            <option value="Indoor & Outdoor">Indoor & Outdoor</option>
          </MDBSelect>
          <MDBInput label="Datum intake" type="date" isRequired {...register("datumIntake")} />
          <MDBInput label="Contactpersoon tijdens intake" placeholder="Naam contactpersoon" {...register("contactpersoon")} />
        </div>

        {/* Monteurs — meervoudige selectie */}
        <div className="mt-4">
          <label className="text-sm font-medium text-slate-700 mb-2 block">
            Intake uitgevoerd door <span className="text-danger-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MONTEURS.map(naam => (
              <label key={naam} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${selectedMonteurs.includes(naam) ? "border-mdb-300 bg-mdb-50" : "border-slate-200 hover:bg-slate-50"}`}>
                <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-mdb-600" checked={selectedMonteurs.includes(naam)} onChange={() => toggleMonteur(naam)} />
                <span className="text-sm text-slate-800">{naam}</span>
              </label>
            ))}
          </div>
          {errors.intakeUitgevoerdDoor && <p className="mt-1 text-xs text-danger-600">{errors.intakeUitgevoerdDoor.message}</p>}
        </div>

        <div className="mt-4">
          <Controller control={control} name="fotoEntree" render={({ field }) => <FotoKnop label="Foto winkel — Entree" value={field.value} onChange={field.onChange} />} />
        </div>
      </MDBCard>

      {/* Schermen */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Schermen</h2>
            <p className="text-sm text-slate-500 mt-0.5">{fields.length} scherm{fields.length !== 1 ? "en" : ""} toegevoegd</p>
          </div>
          <MDBButton variant="secondary" type="button" leftIcon={<Plus />} onClick={addScherm}>Scherm toevoegen</MDBButton>
        </div>
        {fields.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-slate-200 py-12 text-center">
            <Monitor className="h-10 w-10 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">Nog geen schermen toegevoegd</p>
            <MDBButton variant="secondary" type="button" leftIcon={<Plus />} onClick={addScherm} className="mt-3">Scherm toevoegen</MDBButton>
          </div>
        )}
        {fields.map((field, index) => (
          <SchermSectie key={field.id} index={index} control={control} register={register} watch={watch} setValue={setValue} onRemove={() => remove(index)} />
        ))}
      </div>

      {/* Plattegrond */}
      <MDBCard padding="md">
        <MDBCardHeader title="Plattegrond" description="Foto van de ingetekende plattegrond" border />
        <Controller control={control} name="fotoPlattegrond" render={({ field }) => <FotoKnop label="Plattegrond ingetekend" value={field.value} onChange={field.onChange} />} />
      </MDBCard>

      {/* Akkoord */}
      <MDBCard padding="md">
        <MDBCardHeader title="Akkoord" description="Aantallen en handtekening klant" border />
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <MDBInput label="Aantal etalage schermen" type="number" min="0" placeholder="0" {...register("aantalEtalage")} />
            <MDBInput label="Aantal tourniquet schermen" type="number" min="0" placeholder="0" {...register("aantalTourniquet")} />
            <MDBInput label="Aantal indoor schermen" type="number" min="0" placeholder="0" {...register("aantalIndoor")} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MDBInput label="Ondertekend door (naam)" placeholder="Naam contactpersoon" {...register("handtekeningNaam")} />
            <MDBInput label="Datum ondertekening" type="date" {...register("handtekeningDatum")} />
          </div>
          <Controller control={control} name="handtekeningKlant" render={({ field }) => <MDBSignature label="Handtekening contactpersoon" value={field.value} onChange={field.onChange} />} />
        </div>
      </MDBCard>

      <div className="flex items-center justify-end gap-3 pb-6">
        <MDBButton variant="secondary" type="button" onClick={() => router.push("/intake")}>Annuleren</MDBButton>
        <MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Intake opslaan</MDBButton>
      </div>
    </form>
  );
}

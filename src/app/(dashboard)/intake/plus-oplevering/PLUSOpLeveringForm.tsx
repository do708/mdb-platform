"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Plus, Trash2, Send, Camera, X } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBTextarea } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSignature } from "@/components/ui/MDBSignature";
import { PageHeader } from "@/components/layout/TopBar";
import { MONTEURS, PLUS_ZONES_INDOOR, PLUS_OUTDOOR_LOCATIES } from "@/lib/utils/plus-data";

// ── Schema ────────────────────────────────────────────────────
const indoorSchermSchema = z.object({
  zone: z.string().min(1),
  serienummer: z.string().optional(),
  bevestiging: z.string().default(""),
  lengteBuis: z.string().optional(),
  orientatie: z.string().default(""),
  heeftScherm: z.boolean().default(false),
  heeftPlayer: z.boolean().default(false),
  opmerking: z.string().optional(),
});

const outdoorSchermSchema = z.object({
  locatie: z.string().min(1),
  macAdres: z.string().optional(),
  serienummer: z.string().optional(),
  modelcode: z.string().optional(),
  // Player velden
  playerNaam: z.string().optional(),
  playerMacAdres: z.string().optional(),
  meerwerkTourniquet: z.array(z.string()).default([]),
  meerwerkEtalage: z.array(z.string()).default([]),
  bijzonderheden: z.string().optional(),
  fotoScherm: z.string().optional(),
  fotoMacAdres: z.string().optional(),
});

const schema = z.object({
  monteurs: z.array(z.string()).min(1, "Selecteer minimaal één monteur"),
  uitvoerdatum: z.string().min(1),
  typeWerkzaamheden: z.string().default("Installatie PLUS Retail"),
  projectNummer: z.string().optional(),
  naam: z.string().min(1, "Naam is verplicht"),
  adres: z.string().min(1),
  postcodePlaats: z.string().optional(),
  telefoonnummer: z.string().optional(),
  werkzaamhedenOmschrijving: z.string().min(1, "Omschrijving is verplicht"),
  tijden: z.array(z.object({
    medewerker: z.string().min(1),
    datum: z.string().min(1),
    begintijd: z.string().min(1),
    eindtijd: z.string().min(1),
    opmerking: z.string().optional(),
  })),
  handtekeningNaam: z.string().optional(),
  handtekeningKlant: z.string().optional(),
  outdoorSchermen: z.array(outdoorSchermSchema).default([]),
  indoorSchermen: z.array(indoorSchermSchema).default([]),
  fotos: z.array(z.object({ foto: z.string(), beschrijving: z.string().optional() })).default([]),
});

type FormData = z.infer<typeof schema>;

const MEERWERK_OPTIES = [
  "Geen meerwerk",
  "Verlenging tot 450 cm",
  "Verlenging tot 600 cm",
  "Sprong naar de wand tot 150 cm",
];

// ── Helpers ───────────────────────────────────────────────────
function berekenTotaal(begin: string, eind: string) {
  if (!begin || !eind) return "";
  const [bh, bm] = begin.split(":").map(Number);
  const [eh, em] = eind.split(":").map(Number);
  const totaalMin = (eh * 60 + em) - (bh * 60 + bm);
  if (totaalMin <= 0) return "";
  return `${String(Math.floor(totaalMin / 60)).padStart(2, "0")}:${String(totaalMin % 60).padStart(2, "0")}`;
}

// ── Foto component ────────────────────────────────────────────
function FotoKnop({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => onChange(r.result as string); r.readAsDataURL(f); e.target.value = "";
  };
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="h-24 w-36 rounded-lg object-cover border border-slate-200 cursor-pointer" onClick={() => window.open(value, "_blank")} />
          <button type="button" onClick={() => onChange(undefined)} className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-danger-500 text-white shadow">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <>
          <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
          <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-500 hover:border-mdb-300 hover:text-mdb-600 transition-colors">
            <Camera className="h-3.5 w-3.5" />{label}
          </button>
        </>
      )}
    </div>
  );
}

function FotoAdd({ onAdd }: { onAdd: (f: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => onAdd(r.result as string); r.readAsDataURL(f); e.target.value = ""; }} />
      <button type="button" onClick={() => ref.current?.click()}
        className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 hover:border-mdb-300 hover:bg-mdb-50 hover:text-mdb-600 transition-colors">
        <Camera className="h-4 w-4" />Foto toevoegen
      </button>
    </>
  );
}

// ── Outdoor scherm toevoegen panel ────────────────────────────
function OutdoorSchermPanel({ onAdd }: { onAdd: (s: z.infer<typeof outdoorSchermSchema>) => void }) {
  const [open, setOpen] = useState(false);
  const [locatie, setLocatie] = useState("");
  const [macAdres, setMacAdres] = useState("");
  const [serienummer, setSerienummer] = useState("");
  const [modelcode, setModelcode] = useState("");
  const [playerNaam, setPlayerNaam] = useState("");
  const [playerMacAdres, setPlayerMacAdres] = useState("");

  const add = () => {
    if (!locatie) return;
    onAdd({ locatie, macAdres, serienummer, modelcode, playerNaam, playerMacAdres, meerwerkTourniquet: [], meerwerkEtalage: [], bijzonderheden: "" });
    setLocatie(""); setMacAdres(""); setSerienummer(""); setModelcode(""); setPlayerNaam(""); setPlayerMacAdres("");
    setOpen(false);
  };

  return (
    <div>
      <MDBButton variant="secondary" type="button" leftIcon={<Plus />} onClick={() => setOpen(v => !v)}>
        Outdoor scherm toevoegen
      </MDBButton>
      {open && (
        <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-4 space-y-4">
          {/* Scherm */}
          <div>
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Scherm</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">Locatie <span className="text-danger-500">*</span></label>
                <select value={locatie} onChange={e => setLocatie(e.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
                  <option value="">Selecteer locatie...</option>
                  {PLUS_OUTDOOR_LOCATIES.map(l => <option key={l.id} value={l.naam}>{l.naam}</option>)}
                </select>
              </div>
              <MDBInput label="Modelcode" placeholder="Bijv. QM50C" value={modelcode} onChange={e => setModelcode(e.target.value)} className="text-xs h-8" />
              <MDBInput label="MAC adres scherm" placeholder="Bijv. 20:15:de:a8:c4:4c" value={macAdres} onChange={e => setMacAdres(e.target.value)} className="text-xs h-8 font-mono" />
              <MDBInput label="Serienummer scherm" placeholder="Bijv. 0JBBHNQX900307B" value={serienummer} onChange={e => setSerienummer(e.target.value)} className="text-xs h-8 font-mono" />
            </div>
          </div>
          {/* Player */}
          <div className="border-t border-green-200 pt-3">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Mediaspeler</p>
            <div className="grid grid-cols-2 gap-3">
              <MDBInput label="Naam mediaspeler" placeholder="Bijv. mediaspeler etalagescherm" value={playerNaam} onChange={e => setPlayerNaam(e.target.value)} className="text-xs h-8" />
              <MDBInput label="MAC adres mediaspeler" placeholder="Bijv. 2CC54808B37C" value={playerMacAdres} onChange={e => setPlayerMacAdres(e.target.value)} className="text-xs h-8 font-mono" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <MDBButton type="button" size="sm" onClick={add} disabled={!locatie}>Toevoegen</MDBButton>
            <MDBButton type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Annuleren</MDBButton>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Indoor scherm toevoegen panel ─────────────────────────────
function IndoorSchermPanel({ onAdd }: { onAdd: (s: z.infer<typeof indoorSchermSchema>) => void }) {
  const [open, setOpen] = useState(false);
  const [zone, setZone] = useState("");
  const [serienummer, setSerienummer] = useState("");
  const [bevestiging, setBevestiging] = useState("");
  const [lengteBuis, setLengteBuis] = useState("");
  const [orientatie, setOrientatie] = useState("");
  const [heeftScherm, setHeeftScherm] = useState(false);
  const [heeftPlayer, setHeeftPlayer] = useState(false);

  const add = () => {
    if (!zone) return;
    onAdd({ zone, serienummer, bevestiging, lengteBuis, orientatie, heeftScherm, heeftPlayer });
    setZone(""); setSerienummer(""); setBevestiging(""); setLengteBuis(""); setOrientatie(""); setHeeftScherm(false); setHeeftPlayer(false);
    setOpen(false);
  };

  return (
    <div>
      <MDBButton variant="secondary" type="button" leftIcon={<Plus />} onClick={() => setOpen(v => !v)}>
        Indoor scherm toevoegen
      </MDBButton>
      {open && (
        <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Zone <span className="text-danger-500">*</span></label>
              <select value={zone} onChange={e => setZone(e.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
                <option value="">Selecteer zone...</option>
                {PLUS_ZONES_INDOOR.map(z => <option key={z.id} value={z.naam}>{z.naam}</option>)}
              </select>
            </div>
            <MDBInput label="Serienummer / MAC adres" placeholder="S/N of MAC" value={serienummer} onChange={e => setSerienummer(e.target.value)} className="text-xs h-8 font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Bevestiging</label>
              <select value={bevestiging} onChange={e => setBevestiging(e.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
                <option value="">—</option>
                <option value="Bestaand scherm wand">Bestaand scherm wand</option>
                <option value="Bestaand scherm plafond">Bestaand scherm plafond</option>
                <option value="Themaframe">Themaframe</option>
                <option value="Nieuw wand">Nieuw wand</option>
                <option value="Nieuw plafond">Nieuw plafond</option>
              </select>
            </div>
            <MDBInput label="Lengte buis (plafond)" placeholder="Bijv. 120 cm" value={lengteBuis} onChange={e => setLengteBuis(e.target.value)} className="text-xs h-8" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Oriëntatie</label>
            <select value={orientatie} onChange={e => setOrientatie(e.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-mdb-500">
              <option value="">—</option>
              <option value="Landscape">Landscape</option>
              <option value="Portrait">Portrait</option>
            </select>
          </div>
          {/* Scherm / Player checkboxen */}
          <div className="flex items-center gap-6 border-t border-blue-200 pt-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                checked={heeftScherm} onChange={e => setHeeftScherm(e.target.checked)} />
              <span className="text-sm font-medium text-slate-700">Scherm</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                checked={heeftPlayer} onChange={e => setHeeftPlayer(e.target.checked)} />
              <span className="text-sm font-medium text-slate-700">Player</span>
            </label>
          </div>
          <div className="flex gap-2">
            <MDBButton type="button" size="sm" onClick={add} disabled={!zone}>Toevoegen</MDBButton>
            <MDBButton type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Annuleren</MDBButton>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Outdoor scherm detail rij ─────────────────────────────────
function OutdoorSchermRij({ index, register, control, watch, setValue, onRemove }: any) {
  const locatie = watch(`outdoorSchermen.${index}.locatie`);
  const meerwerkTourniquet = watch(`outdoorSchermen.${index}.meerwerkTourniquet`) ?? [];
  const meerwerkEtalage = watch(`outdoorSchermen.${index}.meerwerkEtalage`) ?? [];
  const [expanded, setExpanded] = useState(true);

  const isEtalage = locatie?.toLowerCase().includes("etalage");
  const isTourniquet = locatie?.toLowerCase().includes("tourniquet");

  const toggleMeerwerk = (field: string, optie: string) => {
    const current = field === "tourniquet" ? meerwerkTourniquet : meerwerkEtalage;
    const key = field === "tourniquet" ? `outdoorSchermen.${index}.meerwerkTourniquet` : `outdoorSchermen.${index}.meerwerkEtalage`;
    setValue(key, current.includes(optie) ? current.filter((o: string) => o !== optie) : [...current, optie]);
  };

  return (
    <div className="rounded-xl border border-green-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between bg-green-50 border-b border-green-100 px-4 py-2.5">
        <span className="text-sm font-semibold text-green-800">{locatie}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setExpanded(v => !v)} className="text-xs text-green-600 hover:text-green-800">
            {expanded ? "Inklappen" : "Uitklappen"}
          </button>
          <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={onRemove}><Trash2 className="h-3.5 w-3.5" /></MDBButton>
        </div>
      </div>
      {expanded && (
        <div className="p-4 space-y-4">
          {/* Serienummers tabel */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-slate-200 rounded-lg">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Locatie</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">MAC adres</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Serienummer</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Modelcode</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium text-slate-700">{locatie}</td>
                  <td className="px-3 py-2"><MDBInput {...register(`outdoorSchermen.${index}.macAdres`)} placeholder="xx:xx:xx:xx:xx:xx" className="h-7 text-xs font-mono" /></td>
                  <td className="px-3 py-2"><MDBInput {...register(`outdoorSchermen.${index}.serienummer`)} placeholder="S/N" className="h-7 text-xs font-mono" /></td>
                  <td className="px-3 py-2"><MDBInput {...register(`outdoorSchermen.${index}.modelcode`)} placeholder="Bijv. QM50C" className="h-7 text-xs" /></td>
                </tr>
                {/* Player rij */}
                <tr className="border-t border-slate-100 bg-slate-50/50">
                  <td className="px-3 py-2">
                    <MDBInput {...register(`outdoorSchermen.${index}.playerNaam`)} placeholder="Naam mediaspeler..." className="h-7 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput {...register(`outdoorSchermen.${index}.playerMacAdres`)} placeholder="MAC mediaspeler" className="h-7 text-xs font-mono" />
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-400 italic">Mediaspeler</td>
                  <td className="px-3 py-2"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Meerwerk checkboxen */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(isTourniquet || (!isEtalage && !isTourniquet)) && (
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2">Meerwerk Tourniquet</p>
                <div className="space-y-1.5">
                  {MEERWERK_OPTIES.map(optie => (
                    <label key={optie} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-mdb-600"
                        checked={meerwerkTourniquet.includes(optie)}
                        onChange={() => toggleMeerwerk("tourniquet", optie)} />
                      <span className="text-sm text-slate-700">{optie}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            {(isEtalage || (!isEtalage && !isTourniquet)) && (
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2">Meerwerk Etalage</p>
                <div className="space-y-1.5">
                  {MEERWERK_OPTIES.map(optie => (
                    <label key={optie} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-mdb-600"
                        checked={meerwerkEtalage.includes(optie)}
                        onChange={() => toggleMeerwerk("etalage", optie)} />
                      <span className="text-sm text-slate-700">{optie}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bijzonderheden */}
          <MDBTextarea label="Bijzonderheden / Meerwerk" placeholder="Eventuele bijzonderheden of meerwerk omschrijving..." rows={2} {...register(`outdoorSchermen.${index}.bijzonderheden`)} />

          {/* Foto's */}
          <div className="flex items-start gap-4 flex-wrap">
            <Controller control={control} name={`outdoorSchermen.${index}.fotoScherm`}
              render={({ field }) => <FotoKnop label="Foto scherm" value={field.value} onChange={field.onChange} />} />
            <Controller control={control} name={`outdoorSchermen.${index}.fotoMacAdres`}
              render={({ field }) => <FotoKnop label="Foto MAC adres scherm" value={field.value} onChange={field.onChange} />} />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Hoofd formulier ───────────────────────────────────────────
export function PLUSOpLeveringForm({ currentUserName }: { currentUserName: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      monteurs: [],
      uitvoerdatum: today,
      typeWerkzaamheden: "Installatie PLUS Retail",
      tijden: [],
      outdoorSchermen: [],
      indoorSchermen: [],
      fotos: [],
    },
  });

  const { fields: tijdenFields, append: appendTijd, remove: removeTijd } = useFieldArray({ control, name: "tijden" });
  const { fields: outdoorFields, append: appendOutdoor, remove: removeOutdoor } = useFieldArray({ control, name: "outdoorSchermen" });
  const { fields: indoorFields, append: appendIndoor, remove: removeIndoor } = useFieldArray({ control, name: "indoorSchermen" });
  const { fields: fotoFields, append: appendFoto, remove: removeFoto } = useFieldArray({ control, name: "fotos" });

  const selectedMonteurs = watch("monteurs") ?? [];
  const tijdenValues = watch("tijden") ?? [];

  const toggleMonteur = (naam: string) => {
    const current = selectedMonteurs;
    const nieuw = current.includes(naam) ? current.filter(n => n !== naam) : [...current, naam];
    setValue("monteurs", nieuw);
  };

  const totaalMin = tijdenValues.reduce((acc, t) => {
    const tot = berekenTotaal(t.begintijd, t.eindtijd);
    if (!tot) return acc;
    const [h, m] = tot.split(":").map(Number);
    return acc + h * 60 + m;
  }, 0);
  const totaalStr = totaalMin ? `${String(Math.floor(totaalMin / 60)).padStart(2, "0")}:${String(totaalMin % 60).padStart(2, "0")}` : "";

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: "PLUS Oplevering", siteName: data.naam, siteAddress: `${data.adres}, ${data.postcodePlaats ?? ""}`, formData: data }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("PLUS Oplevering opgeslagen");
      router.push("/intake");
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl" noValidate>
      <PageHeader
        title="PLUS Oplevering"
        description="Opleveringsformulier installatie PLUS Retail"
        actions={<MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Oplevering opslaan</MDBButton>}
      />

      {/* ── Uitvoering + Adres ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MDBCard padding="md">
          <MDBCardHeader title="Uitvoering" border />
          <div className="space-y-3">
            <MDBInput label="Uitvoerdatum" type="date" isRequired {...register("uitvoerdatum")} />
            <MDBInput label="Type werkzaamheden" {...register("typeWerkzaamheden")} />
            <MDBInput label="Project nummer" placeholder="Bijv. #INC-35875" {...register("projectNummer")} />
          </div>
        </MDBCard>

        <MDBCard padding="md">
          <MDBCardHeader title="Adres uitvoering" border />
          <div className="space-y-3">
            <MDBInput label="Naam" isRequired placeholder="Bijv. PLUS Overloon 14 Oktoberplein" error={errors.naam?.message} {...register("naam")} />
            <MDBInput label="Adres" isRequired placeholder="Straat en huisnummer" error={errors.adres?.message} {...register("adres")} />
            <MDBInput label="Postcode / plaats" placeholder="1234 AB Plaatsnaam" {...register("postcodePlaats")} />
            <MDBInput label="Telefoonnummer" type="tel" {...register("telefoonnummer")} />
          </div>
        </MDBCard>
      </div>

      {/* ── Werkzaamheden ── */}
      <MDBCard padding="md">
        <MDBCardHeader title="Werkzaamheden uitgevoerd" border />
        <MDBTextarea label="Omschrijving" isRequired placeholder="Bijv. 5x player achter bestaand scherm gemonteerd" rows={3} error={errors.werkzaamhedenOmschrijving?.message} {...register("werkzaamhedenOmschrijving")} />
      </MDBCard>

      {/* ── Gewerkte tijden ── */}
      <MDBCard padding="none">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <MDBCardHeader title="Gewerkte tijden" description="Automatisch gevuld bij aanvinken monteurs" />
          <MDBButton variant="secondary" size="sm" type="button" leftIcon={<Plus />}
            onClick={() => appendTijd({ medewerker: "", datum: today, begintijd: "08:00", eindtijd: "17:00", opmerking: "" })}>
            Rij toevoegen
          </MDBButton>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase min-w-[160px]">Medewerker</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Datum</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase w-24">Begintijd</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase w-24">Eindtijd</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase w-20">Totaal</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Opmerking</th>
                <th className="w-10 px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tijdenFields.map((field, index) => {
                const begin = tijdenValues?.[index]?.begintijd ?? "";
                const eind = tijdenValues?.[index]?.eindtijd ?? "";
                const totaal = berekenTotaal(begin, eind);
                return (
                  <tr key={field.id} className="bg-white">
                    <td className="px-3 py-2">
                      <MDBSelect {...register(`tijden.${index}.medewerker`)} className="h-8 text-xs">
                        <option value="">Selecteer...</option>
                        {MONTEURS.map(n => <option key={n} value={n}>{n}</option>)}
                      </MDBSelect>
                    </td>
                    <td className="px-3 py-2"><MDBInput type="date" {...register(`tijden.${index}.datum`)} className="h-8 text-xs w-36" /></td>
                    <td className="px-3 py-2"><MDBInput type="time" {...register(`tijden.${index}.begintijd`)} className="h-8 text-xs w-24" /></td>
                    <td className="px-3 py-2"><MDBInput type="time" {...register(`tijden.${index}.eindtijd`)} className="h-8 text-xs w-24" /></td>
                    <td className="px-3 py-2"><span className={`text-sm font-semibold ${totaal ? "text-slate-900" : "text-slate-300"}`}>{totaal || "—"}</span></td>
                    <td className="px-3 py-2"><MDBInput placeholder="Optioneel" {...register(`tijden.${index}.opmerking`)} className="h-8 text-xs" /></td>
                    <td className="px-3 py-2">
                      {tijdenFields.length > 1 && <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={() => removeTijd(index)}><Trash2 className="h-3.5 w-3.5" /></MDBButton>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {tijdenFields.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t-2 border-slate-200">
                  <td colSpan={4} className="px-4 py-2.5 text-xs font-semibold text-slate-600 uppercase">Totaal alle medewerkers</td>
                  <td className="px-3 py-2.5"><span className="text-sm font-bold text-slate-900">{totaalStr || "—"}</span></td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className="border-t border-slate-100 p-5">
          <p className="text-xs text-slate-400 italic">Handtekening staat onderaan het formulier</p>
        </div>
      </MDBCard>

      {/* ── OUTDOOR Serienummers ── */}
      <MDBCard padding="none">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Installatie — Serienummers per zone</h3>
            <p className="text-sm text-green-700 font-medium mt-0.5">PLUS Retail Outdoor</p>
          </div>
          <OutdoorSchermPanel onAdd={s => appendOutdoor(s)} />
        </div>

        {outdoorFields.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            Nog geen outdoor schermen toegevoegd — klik op "Outdoor scherm toevoegen"
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {outdoorFields.map((field, index) => (
              <OutdoorSchermRij
                key={field.id}
                index={index}
                register={register}
                control={control}
                watch={watch}
                setValue={setValue}
                onRemove={() => removeOutdoor(index)}
              />
            ))}
          </div>
        )}
      </MDBCard>

      {/* ── INDOOR Serienummers ── */}
      <MDBCard padding="none">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Installatie — Serienummers per zone</h3>
            <p className="text-sm text-blue-700 font-medium mt-0.5">PLUS Retail Indoor</p>
          </div>
          <IndoorSchermPanel onAdd={s => appendIndoor(s)} />
        </div>

        {indoorFields.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            Nog geen indoor zones toegevoegd — klik op "Indoor scherm toevoegen"
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 bg-blue-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-blue-700 uppercase min-w-[200px]">Zone</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-blue-700 uppercase min-w-[160px]">Serienummer</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-blue-700 uppercase min-w-[160px]">Bevestiging</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-blue-700 uppercase w-28">Lengte buis</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-blue-700 uppercase w-28">Oriëntatie</th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-blue-700 uppercase w-20">Scherm</th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-blue-700 uppercase w-20">Player</th>
                  <th className="w-10 px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {indoorFields.map((field, index) => (
                  <tr key={field.id} className="bg-white hover:bg-slate-50/50">
                    <td className="px-4 py-2 font-medium text-slate-800">{watch(`indoorSchermen.${index}.zone`)}</td>
                    <td className="px-3 py-2"><MDBInput placeholder="S/N of MAC" {...register(`indoorSchermen.${index}.serienummer`)} className="h-8 text-xs font-mono" /></td>
                    <td className="px-3 py-2">
                      <MDBSelect {...register(`indoorSchermen.${index}.bevestiging`)} className="h-8 text-xs">
                        <option value="">—</option>
                        <option value="Bestaand scherm wand">Bestaand scherm wand</option>
                        <option value="Bestaand scherm plafond">Bestaand scherm plafond</option>
                        <option value="themaframe">Themaframe</option>
                        <option value="Nieuw wand">Nieuw wand</option>
                        <option value="Nieuw plafond">Nieuw plafond</option>
                      </MDBSelect>
                    </td>
                    <td className="px-3 py-2"><MDBInput placeholder="Bijv. 120 cm" {...register(`indoorSchermen.${index}.lengteBuis`)} className="h-8 text-xs w-24" /></td>
                    <td className="px-3 py-2">
                      <select {...register(`indoorSchermen.${index}.orientatie`)} className="h-8 w-28 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-none focus:ring-1 focus:ring-mdb-500">
                        <option value="">—</option>
                        <option value="Landscape">Landscape</option>
                        <option value="Portrait">Portrait</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                        {...register(`indoorSchermen.${index}.heeftScherm`)} />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                        {...register(`indoorSchermen.${index}.heeftPlayer`)} />
                    </td>
                    <td className="px-3 py-2"><MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={() => removeIndoor(index)}><Trash2 className="h-3.5 w-3.5" /></MDBButton></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </MDBCard>

      {/* ── Foto's ── */}
      <MDBCard padding="md">
        <MDBCardHeader title="Foto's installatie" description="Algemene foto's van de uitgevoerde installatie" border />
        <div className="space-y-3">
          <FotoAdd onAdd={foto => appendFoto({ foto, beschrijving: "" })} />
          {fotoFields.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 mt-3">
              {fotoFields.map((field, index) => (
                <div key={field.id} className="relative group rounded-xl overflow-hidden border border-slate-200">
                  <img src={field.foto} alt={`Foto ${index + 1}`} className="w-full aspect-square object-cover cursor-pointer" onClick={() => window.open(field.foto, "_blank")} />
                  <div className="p-2 bg-white border-t border-slate-100">
                    <MDBInput placeholder="Beschrijving..." {...register(`fotos.${index}.beschrijving`)} className="h-7 text-xs" />
                  </div>
                  <button type="button" onClick={() => removeFoto(index)} className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-danger-500 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </MDBCard>

      {/* ── Handtekening ── */}
      <MDBCard padding="md">
        <MDBCardHeader title="Akkoord" description="Ondertekening door contactpersoon ter plaatse" border />
        <div className="space-y-4">
          <MDBInput label="Getekend door" placeholder="Naam contactpersoon" {...register("handtekeningNaam")} />
          <Controller control={control} name="handtekeningKlant" render={({ field }) => (
            <MDBSignature label="Handtekening contactpersoon" value={field.value} onChange={field.onChange} />
          )} />
        </div>
      </MDBCard>

      <div className="flex items-center justify-end gap-3 pb-6">
        <MDBButton variant="secondary" type="button" onClick={() => router.push("/intake")}>Annuleren</MDBButton>
        <MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Oplevering opslaan</MDBButton>
      </div>
    </form>
  );
}

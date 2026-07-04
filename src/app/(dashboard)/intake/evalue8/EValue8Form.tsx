"use client";

import { useRef, useState } from "react";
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

type JaNee = "ja" | "nee" | "onbekend" | "nvt" | "";

// ── Helpers ───────────────────────────────────────────────────
function JaNeeToggle({ value, onChange, jaKleur = "bg-green-500 text-white border-green-500", neeKleur = "bg-red-500 text-white border-red-500", opties }: {
  value: JaNee; onChange: (v: JaNee) => void;
  jaKleur?: string; neeKleur?: string;
  opties?: { key: string; label: string; cls: string }[];
}) {
  const standaard = [
    { key: "ja", label: "Ja", cls: value === "ja" ? jaKleur : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
    { key: "nee", label: "Nee", cls: value === "nee" ? neeKleur : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
  ];
  const lijst = opties ?? standaard;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {lijst.map(opt => (
        <button key={opt.key} type="button"
          onClick={() => onChange(value === opt.key ? "" : opt.key as JaNee)}
          className={`rounded-md border px-3 py-1 text-sm font-medium transition-all ${opt.cls}`}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// Ja/Nee met subopties bij Ja
function JaNeeMetOpties({ value, onChange, subOpties, register, prefix }: {
  value: JaNee; onChange: (v: JaNee) => void;
  subOpties: { key: string; label: string }[];
  register: any; prefix: string;
}) {
  return (
    <div className="space-y-2">
      <JaNeeToggle value={value} onChange={onChange} />
      {value === "ja" && (
        <div className="ml-1 border-l-2 border-green-300 pl-3 pt-1">
          <div className="flex flex-wrap gap-3">
            {subOpties.map(opt => (
              <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                  {...register(`${prefix}_${opt.key}`)} />
                <span className="text-sm text-slate-700">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Checkbox installatie met aantal + uren
function CheckboxMetVelden({ label, sublabel, checked, onCheck, register, aantalName, urenName }: {
  label: string; sublabel?: string; checked: boolean; onCheck: (v: boolean) => void;
  register: any; aantalName: string; urenName: string;
}) {
  return (
    <div className={`rounded-lg border p-3 transition-all ${checked ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}>
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600 mt-0.5 shrink-0"
          checked={checked} onChange={e => onCheck(e.target.checked)} />
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-800">{label}</p>
          {sublabel && <p className="text-xs text-slate-500">{sublabel}</p>}
          {checked && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">Aantal</label>
                <input type="number" min="0" placeholder="0" {...register(aantalName)}
                  className="h-8 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">Gewerkte uren</label>
                <input type="number" min="0" step="0.5" placeholder="0" {...register(urenName)}
                  className="h-8 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            </div>
          )}
        </div>
      </label>
    </div>
  );
}

function Vraag({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-3 border-b border-slate-100 last:border-0">
      <p className="text-sm font-medium text-slate-800 mb-2">{label}</p>
      {children}
    </div>
  );
}

function Sectie({ nummer, titel, children }: { nummer: string; titel: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-700 px-4 py-2.5 flex items-center gap-2">
        <span className="text-xs font-bold text-slate-300">{nummer}</span>
        <h3 className="text-sm font-bold text-white">{titel}</h3>
      </div>
      <div className="bg-white px-4 py-1">{children}</div>
    </div>
  );
}

function FotoKnop({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX = 1200;
      let w = img.width, h = img.height;
      if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
      if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
      onChange(canvas.toDataURL("image/jpeg", 0.7));
      URL.revokeObjectURL(url);
    };
    img.src = url;
    e.target.value = "";
  };
  return (
    <div className="mt-2">
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="h-28 w-40 rounded-lg object-cover border border-slate-200 cursor-pointer" onClick={() => window.open(value, "_blank")} />
          <button type="button" onClick={() => onChange(undefined)} className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white shadow">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <>
          <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
          <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-500 hover:border-blue-300 hover:text-blue-600 transition-colors">
            <Camera className="h-3.5 w-3.5" />{label}
          </button>
        </>
      )}
    </div>
  );
}

// ── Schema (dynamisch voor alle checkboxen) ───────────────────
const schema = z.object({
  projectnaam: z.string().min(1, "Verplicht"),
  adres: z.string().optional(),
  datum: z.string(),
  monteur: z.string().optional(),

  // WKS
  wks_easy: z.boolean().default(false), wks_easy_aantal: z.string().optional(), wks_easy_uren: z.string().optional(),
  wks_full: z.boolean().default(false), wks_full_aantal: z.string().optional(), wks_full_uren: z.string().optional(),
  wks_kort: z.boolean().default(false), wks_kort_aantal: z.string().optional(), wks_kort_uren: z.string().optional(),
  wks_lang: z.boolean().default(false), wks_lang_aantal: z.string().optional(), wks_lang_uren: z.string().optional(),

  // Kiosk
  kiosk_easy: z.boolean().default(false), kiosk_easy_aantal: z.string().optional(), kiosk_easy_uren: z.string().optional(),
  kiosk_full: z.boolean().default(false), kiosk_full_aantal: z.string().optional(), kiosk_full_uren: z.string().optional(),
  kiosk_extended: z.boolean().default(false), kiosk_extended_aantal: z.string().optional(), kiosk_extended_uren: z.string().optional(),
  kiosk_demontage: z.boolean().default(false), kiosk_demontage_aantal: z.string().optional(), kiosk_demontage_uren: z.string().optional(),

  // DS
  ds_extra: z.boolean().default(false), ds_extra_aantal: z.string().optional(), ds_extra_uren: z.string().optional(),
  ds_player: z.boolean().default(false), ds_player_aantal: z.string().optional(), ds_player_uren: z.string().optional(),
  ds_swap: z.boolean().default(false), ds_swap_aantal: z.string().optional(), ds_swap_uren: z.string().optional(),

  // Service
  svc_balie: z.boolean().default(false), svc_balie_aantal: z.string().optional(), svc_balie_uren: z.string().optional(),
  svc_type1: z.boolean().default(false), svc_type1_aantal: z.string().optional(), svc_type1_uren: z.string().optional(),
  svc_type2: z.boolean().default(false), svc_type2_aantal: z.string().optional(), svc_type2_uren: z.string().optional(),

  // Spare player
  sparePlayer: z.string().default(""),
  spare_btr5: z.boolean().default(false), spare_btr5_aantal: z.string().optional(),
  spare_gd: z.boolean().default(false), spare_gd_aantal: z.string().optional(),
  spare_kiosk156: z.boolean().default(false), spare_kiosk156_aantal: z.string().optional(),
  spare_kiosk21: z.boolean().default(false), spare_kiosk21_aantal: z.string().optional(),
  spareMelding: z.string().default(""),

  opmerkingen_installatie: z.string().optional(),

  // TV Beugels aantallen
  nieuweBeugel: z.string().default(""),
  beugel_nieuw_muur: z.boolean().default(false), beugel_nieuw_muur_aantal: z.string().optional(),
  beugel_nieuw_zwenk: z.boolean().default(false), beugel_nieuw_zwenk_aantal: z.string().optional(),
  beugel_nieuw_plafond150: z.boolean().default(false), beugel_nieuw_plafond150_aantal: z.string().optional(),
  beugel_nieuw_plafond300: z.boolean().default(false), beugel_nieuw_plafond300_aantal: z.string().optional(),
  beugel_nieuw_vloer: z.boolean().default(false), beugel_nieuw_vloer_aantal: z.string().optional(),
  beugel_nieuw_overig: z.boolean().default(false), beugel_nieuw_overig_aantal: z.string().optional(),
  bestaandeBeugel: z.string().default(""),
  beugel_best_muur: z.boolean().default(false), beugel_best_muur_aantal: z.string().optional(),
  beugel_best_zwenk: z.boolean().default(false), beugel_best_zwenk_aantal: z.string().optional(),
  beugel_best_plafond150: z.boolean().default(false), beugel_best_plafond150_aantal: z.string().optional(),
  beugel_best_plafond300: z.boolean().default(false), beugel_best_plafond300_aantal: z.string().optional(),
  beugel_best_vloer: z.boolean().default(false), beugel_best_vloer_aantal: z.string().optional(),
  beugel_best_overig: z.boolean().default(false), beugel_best_overig_aantal: z.string().optional(),

  // HDMI aantallen
  hdmiKabels: z.string().default(""),
  hdmi_1m: z.boolean().default(false), hdmi_1m_aantal: z.string().optional(),
  hdmi_2m: z.boolean().default(false), hdmi_2m_aantal: z.string().optional(),
  hdmi_3m: z.boolean().default(false), hdmi_3m_aantal: z.string().optional(),
  hdmi_5m: z.boolean().default(false), hdmi_5m_aantal: z.string().optional(),
  hdmi_75m: z.boolean().default(false), hdmi_75m_aantal: z.string().optional(),
  hdmi_10m: z.boolean().default(false), hdmi_10m_aantal: z.string().optional(),
  hdmiSplitters: z.string().default(""),
  hdmi_split_1x2: z.boolean().default(false), hdmi_split_1x2_aantal: z.string().optional(),
  hdmi_split_1x4: z.boolean().default(false), hdmi_split_1x4_aantal: z.string().optional(),

  // Patchkabels aantallen
  patchkabels: z.string().default(""),
  patch_1m: z.boolean().default(false), patch_1m_aantal: z.string().optional(),
  patch_2m: z.boolean().default(false), patch_2m_aantal: z.string().optional(),
  patch_3m: z.boolean().default(false), patch_3m_aantal: z.string().optional(),
  patch_5m: z.boolean().default(false), patch_5m_aantal: z.string().optional(),
  patch_75m: z.boolean().default(false), patch_75m_aantal: z.string().optional(),
  patch_10m: z.boolean().default(false), patch_10m_aantal: z.string().optional(),

  // Switches aantallen
  switches: z.string().default(""),
  switch_5: z.boolean().default(false), switch_5_aantal: z.string().optional(),
  switch_8: z.boolean().default(false), switch_8_aantal: z.string().optional(),
  switch_8poe: z.boolean().default(false), switch_8poe_aantal: z.string().optional(),
  switch_anders: z.string().optional(),

  // UTP aantallen
  utpGetrokken: z.string().default(""),
  utp_type2: z.boolean().default(false), utp_type2_aantal: z.string().optional(),
  utp_type3: z.boolean().default(false), utp_type3_aantal: z.string().optional(),
  utp_type4: z.boolean().default(false), utp_type4_aantal: z.string().optional(),
  utp_type5: z.boolean().default(false), utp_type5_aantal: z.string().optional(),
  utp_type6: z.boolean().default(false), utp_type6_aantal: z.string().optional(),
  utp_type7: z.boolean().default(false), utp_type7_aantal: z.string().optional(),

  // Stroomkabel aantallen
  stroomkabel: z.string().default(""),
  stroom_type1: z.boolean().default(false), stroom_type1_aantal: z.string().optional(),
  stroom_type2: z.boolean().default(false), stroom_type2_aantal: z.string().optional(),
  stroom_type3: z.boolean().default(false), stroom_type3_aantal: z.string().optional(),

  // Verlengsnoeren aantallen
  verlengsnoeren: z.string().default(""),
  verleng_15: z.boolean().default(false), verleng_15_aantal: z.string().optional(),
  verleng_3: z.boolean().default(false), verleng_3_aantal: z.string().optional(),
  verleng_5: z.boolean().default(false), verleng_5_aantal: z.string().optional(),

  // Besturing & Audio aantallen
  besturingAudio: z.string().default(""),
  audio_rs232_1m: z.boolean().default(false), audio_rs232_1m_aantal: z.string().optional(),
  audio_rs232_5m: z.boolean().default(false), audio_rs232_5m_aantal: z.string().optional(),
  audio_rs232_10m: z.boolean().default(false), audio_rs232_10m_aantal: z.string().optional(),
  audio_usb: z.boolean().default(false), audio_usb_aantal: z.string().optional(),

  // Multicast
  multicastSet: z.string().default(""),
  multi_zenders: z.string().optional(),
  multi_ontvangers: z.string().optional(),

  opmerkingen_materialen: z.string().optional(),

  // Checklist
  check1_werkend: z.string().default(""),
  check2_lichtnet: z.string().default(""),
  check3_wifi: z.string().default(""),
  check3_wifi_kwaliteit: z.string().default(""),
  check4_remote: z.string().default(""),
  check5_locatie: z.array(z.string()).default([]),
  check5_achter_aantal: z.string().optional(),
  check5_patchkast_aantal: z.string().optional(),
  check5_plafond_aantal: z.string().optional(),
  check5_kiosk_aantal: z.string().optional(),
  check5_anders_aantal: z.string().optional(),
  check6_afval: z.string().default(""),

  // Foto's
  fotoScherm1: z.string().optional(), fotoScherm2: z.string().optional(), fotoScherm3: z.string().optional(),
  fotoPlayer: z.string().optional(), fotoKiosk: z.string().optional(), fotoExtra: z.string().optional(),

  handtekeningNaam: z.string().optional(),
  handtekening: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

// ── Formulier ─────────────────────────────────────────────────
export function EValue8Form({ currentUserName }: { currentUserName: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : "";

  const { register, control, handleSubmit, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      datum: today, monteur: currentUserName,
      check5_locatie: [],
      wks_easy: false, wks_full: false, wks_kort: false, wks_lang: false,
      kiosk_easy: false, kiosk_full: false, kiosk_extended: false, kiosk_demontage: false,
      ds_extra: false, ds_player: false, ds_swap: false,
      svc_balie: false, svc_type1: false, svc_type2: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/inspection", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: data.projectnaam, department: "eValue8", inspectorName: data.monteur, inspectionDate: data.datum, riskLevel: "LOW", formData: data }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("eValue8 opleverdocument opgeslagen");
      router.push("/workorders");
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const jaNeeCtrl = (name: keyof FormData, jaKleur?: string, neeKleur?: string) => (
    <Controller control={control} name={name}
      render={({ field }) => <JaNeeToggle value={field.value as JaNee} onChange={field.onChange} jaKleur={jaKleur} neeKleur={neeKleur} />} />
  );

  const cbVeld = (boolName: keyof FormData, label: string, sublabel: string, aantalName: keyof FormData, urenName: keyof FormData) => {
    const checked = watch(boolName) as boolean;
    return <CheckboxMetVelden label={label} sublabel={sublabel} checked={checked} onCheck={v => setValue(boolName, v)}
      register={register} aantalName={aantalName as string} urenName={urenName as string} />;
  };

  // Ja/Nee met checkboxen + aantal per aangevinkt item
  const jaNeeCheckboxen = (jaNeeField: keyof FormData, subItems: { field: keyof FormData; label: string; aantalField?: keyof FormData }[], extra?: React.ReactNode) => {
    const val = watch(jaNeeField) as JaNee;
    return (
      <div className="space-y-2">
        <Controller control={control} name={jaNeeField}
          render={({ field }) => <JaNeeToggle value={field.value as JaNee} onChange={field.onChange} />} />
        {val === "ja" && (
          <div className="ml-1 border-l-2 border-green-300 pl-3 pt-1 space-y-2">
            {subItems.map(item => {
              const isChecked = watch(item.field) as boolean;
              return (
                <div key={item.field as string} className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-all ${isChecked ? "border-blue-300 bg-blue-50" : "border-slate-100 bg-white"}`}>
                  <label className="flex items-center gap-2 cursor-pointer flex-1">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                      {...register(item.field)} />
                    <span className="text-sm text-slate-700">{item.label}</span>
                  </label>
                  {isChecked && item.aantalField && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs text-slate-500">Aantal:</span>
                      <input type="number" min="1" placeholder="1" {...register(item.aantalField)}
                        className="h-7 w-16 rounded border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                  )}
                </div>
              );
            })}
            {extra}
          </div>
        )}
      </div>
    );
  };

  const BEUGEL_TYPEN = [
    { field: "beugel_nieuw_muur" as const, label: "Muurbeugel", aantalField: "beugel_nieuw_muur_aantal" as const },
    { field: "beugel_nieuw_zwenk" as const, label: "Zwenkbeugel", aantalField: "beugel_nieuw_zwenk_aantal" as const },
    { field: "beugel_nieuw_plafond150" as const, label: "Plafondbeugel 150cm", aantalField: "beugel_nieuw_plafond150_aantal" as const },
    { field: "beugel_nieuw_plafond300" as const, label: "Plafondbeugel 300cm", aantalField: "beugel_nieuw_plafond300_aantal" as const },
    { field: "beugel_nieuw_vloer" as const, label: "Vloerstandaard", aantalField: "beugel_nieuw_vloer_aantal" as const },
    { field: "beugel_nieuw_overig" as const, label: "Overig", aantalField: "beugel_nieuw_overig_aantal" as const },
  ];
  const BEUGEL_BEST = [
    { field: "beugel_best_muur" as const, label: "Muurbeugel", aantalField: "beugel_best_muur_aantal" as const },
    { field: "beugel_best_zwenk" as const, label: "Zwenkbeugel", aantalField: "beugel_best_zwenk_aantal" as const },
    { field: "beugel_best_plafond150" as const, label: "Plafondbeugel 150cm", aantalField: "beugel_best_plafond150_aantal" as const },
    { field: "beugel_best_plafond300" as const, label: "Plafondbeugel 300cm", aantalField: "beugel_best_plafond300_aantal" as const },
    { field: "beugel_best_vloer" as const, label: "Vloerstandaard", aantalField: "beugel_best_vloer_aantal" as const },
    { field: "beugel_best_overig" as const, label: "Overig", aantalField: "beugel_best_overig_aantal" as const },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit, () => toast.error("Controleer de verplichte velden"))} className="space-y-5 max-w-3xl" noValidate>
      <PageHeader title="eValue8 Opleverdocument" description="eValue8 New Media Applications"
        actions={<MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Opslaan</MDBButton>} />

      {/* Projectgegevens */}
      <MDBCard padding="md">
        <MDBCardHeader title="Projectgegevens" border />
        <div className="grid grid-cols-2 gap-4">
          <MDBInput label="Projectnaam" isRequired placeholder="Bijv. Huisartsenpraktijk Arkel" {...register("projectnaam")} />
          <MDBInput label="Datum" type="date" {...register("datum")} />
          <div className="col-span-2"><MDBInput label="Adres" placeholder="Straat, postcode, stad" {...register("adres")} /></div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Monteur</label>
            <select {...register("monteur")} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              {MONTEURS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </MDBCard>

      {/* Installatiegegevens */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-800">Installatiegegevens</h2>

        <Sectie nummer="1." titel="Werkplek (WKS) Installatie">
          <div className="py-3 space-y-3">
            {cbVeld("wks_easy", "Installatie WKS Easy", "Aansluiting 220v / netwerk max. 1 meter", "wks_easy_aantal", "wks_easy_uren")}
            {cbVeld("wks_full", "Installatie WKS Full", "Aansluiting 220v / netwerk max. 3 meter", "wks_full_aantal", "wks_full_uren")}
            {cbVeld("wks_kort", "Vervolginstallatie (Kort)", "Tijdsduur < 15 minuten", "wks_kort_aantal", "wks_kort_uren")}
            {cbVeld("wks_lang", "Vervolginstallatie (Lang)", "Tijdsduur > 15 minuten", "wks_lang_aantal", "wks_lang_uren")}
          </div>
        </Sectie>

        <Sectie nummer="2." titel="Kiosk Installatie">
          <div className="py-3 space-y-3">
            {cbVeld("kiosk_easy", "Installatie Kiosk Easy", "Bekabeling max. 1 meter", "kiosk_easy_aantal", "kiosk_easy_uren")}
            {cbVeld("kiosk_full", "Installatie Kiosk Full", "Bekabeling max. 3 meter", "kiosk_full_aantal", "kiosk_full_uren")}
            {cbVeld("kiosk_extended", "Installatie Kiosk Extended", "Bekabeling max. 10 meter", "kiosk_extended_aantal", "kiosk_extended_uren")}
            {cbVeld("kiosk_demontage", "Demontage Kiosk", "Verwijderen van bestaande kiosk", "kiosk_demontage_aantal", "kiosk_demontage_uren")}
          </div>
        </Sectie>

        <Sectie nummer="3." titel="Digital Signage (DS)">
          <div className="py-3 space-y-3">
            {cbVeld("ds_extra", "Extra scherm op locatie", "Alleen i.c.m. volledige installatie", "ds_extra_aantal", "ds_extra_uren")}
            {cbVeld("ds_player", "Installatie DS Player", "Aansluiten op een bestaand scherm", "ds_player_aantal", "ds_player_uren")}
            {cbVeld("ds_swap", "Installatie DS Swap", "Wisselen van scherm of player op bestaande installatie", "ds_swap_aantal", "ds_swap_uren")}
          </div>
        </Sectie>

        <Sectie nummer="4." titel="Service, Software & Storingen">
          <div className="py-3 space-y-3">
            {cbVeld("svc_balie", "Installatie Balie software", "Softwarematige installatie", "svc_balie_aantal", "svc_balie_uren")}
            {cbVeld("svc_type1", "Storing Type 1", "Inclusief voorrijkosten + 1 uur installatie", "svc_type1_aantal", "svc_type1_uren")}
            {cbVeld("svc_type2", "Storing Type 2", "Max. 1 uur installatie (excl. voorrijkosten)", "svc_type2_aantal", "svc_type2_uren")}
          </div>
        </Sectie>

        {/* Spare player */}
        <Sectie nummer="5." titel="Spare player geïnstalleerd?">
          <Vraag label="Is er een spare player geïnstalleerd?">
            <div className="space-y-2">
              {jaNeeCtrl("sparePlayer")}
              {watch("sparePlayer") === "ja" && (
                <div className="ml-1 border-l-2 border-green-300 pl-3 pt-1 space-y-2">
                  <p className="text-xs font-medium text-slate-600">Welk type/formaat:</p>
                  <div className="space-y-2">
                    {[
                      { field: "spare_btr5" as const, label: "BTR 5", aantalField: "spare_btr5_aantal" as const },
                      { field: "spare_gd" as const, label: "GD", aantalField: "spare_gd_aantal" as const },
                      { field: "spare_kiosk156" as const, label: 'Kiosk Tablet 15,6"', aantalField: "spare_kiosk156_aantal" as const },
                      { field: "spare_kiosk21" as const, label: 'Kiosk Tablet 21"', aantalField: "spare_kiosk21_aantal" as const },
                    ].map(item => {
                      const isChecked = watch(item.field);
                      return (
                        <div key={item.field} className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-all ${isChecked ? "border-blue-300 bg-blue-50" : "border-slate-100 bg-white"}`}>
                          <label className="flex items-center gap-2 cursor-pointer flex-1">
                            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600" {...register(item.field)} />
                            <span className="text-sm text-slate-700">{item.label}</span>
                          </label>
                          {isChecked && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-xs text-slate-500">Aantal:</span>
                              <input type="number" min="1" placeholder="1" {...register(item.aantalField)}
                                className="h-7 w-16 rounded border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2">
                    <p className="text-xs font-medium text-slate-600 mb-1">Melding gemaakt bij eValue8?</p>
                    {jaNeeCtrl("spareMelding")}
                  </div>
                </div>
              )}
            </div>
          </Vraag>
        </Sectie>

        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">Opmerkingen installatie</label>
          <MDBTextarea placeholder="Opmerkingen over de installatie..." rows={3} {...register("opmerkingen_installatie")} />
        </div>
      </div>

      {/* Gebruikte materialen */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-800">Gebruikte materialen</h2>

        <Sectie nummer="1." titel="TV Beugels">
          <Vraag label="Heb je nieuwe TV beugels gemonteerd?">
            {jaNeeCheckboxen("nieuweBeugel", BEUGEL_TYPEN)}
          </Vraag>
          <Vraag label="Heb je bestaande TV beugels gemonteerd?">
            {jaNeeCheckboxen("bestaandeBeugel", BEUGEL_BEST)}
          </Vraag>
        </Sectie>

        <Sectie nummer="2." titel="Beeld & Video (HDMI)">
          <Vraag label="Heb je extra HDMI kabels gebruikt?">
            {jaNeeCheckboxen("hdmiKabels", [
              { field: "hdmi_1m", label: "HDMI kabel, 1 meter", aantalField: "hdmi_1m_aantal" },
              { field: "hdmi_2m", label: "HDMI kabel, 2 meter", aantalField: "hdmi_2m_aantal" },
              { field: "hdmi_3m", label: "HDMI kabel, 3 meter", aantalField: "hdmi_3m_aantal" },
              { field: "hdmi_5m", label: "HDMI kabel, 5 meter", aantalField: "hdmi_5m_aantal" },
              { field: "hdmi_75m", label: "HDMI kabel, 7,5 meter", aantalField: "hdmi_75m_aantal" },
              { field: "hdmi_10m", label: "HDMI kabel, 10 meter", aantalField: "hdmi_10m_aantal" },
            ] as any)}
          </Vraag>
          <Vraag label="Heb je extra HDMI splitters gebruikt?">
            {jaNeeCheckboxen("hdmiSplitters", [
              { field: "hdmi_split_1x2", label: "HDMI Splitter, 1x2 (1 ingang, 2 uitgangen)", aantalField: "hdmi_split_1x2_aantal" },
              { field: "hdmi_split_1x4", label: "HDMI Splitter, 1x4 (1 ingang, 4 uitgangen)", aantalField: "hdmi_split_1x4_aantal" },
            ] as any)}
          </Vraag>
        </Sectie>

        <Sectie nummer="3." titel="Netwerk & Internet">
          <Vraag label="Heb je extra patchkabels gebruikt?">
            {jaNeeCheckboxen("patchkabels", [
              { field: "patch_1m", label: "Patch kabel, 1 meter", aantalField: "patch_1m_aantal" },
              { field: "patch_2m", label: "Patch kabel, 2 meter", aantalField: "patch_2m_aantal" },
              { field: "patch_3m", label: "Patch kabel, 3 meter", aantalField: "patch_3m_aantal" },
              { field: "patch_5m", label: "Patch kabel, 5 meter", aantalField: "patch_5m_aantal" },
              { field: "patch_75m", label: "Patch kabel, 7,5 meter", aantalField: "patch_75m_aantal" },
              { field: "patch_10m", label: "Patch kabel, 10 meter", aantalField: "patch_10m_aantal" },
            ] as any)}
          </Vraag>
          <Vraag label="Heb je extra switches gebruikt?">
            {jaNeeCheckboxen("switches", [
              { field: "switch_5", label: "Gigabit Switch, 5-voudig", aantalField: "switch_5_aantal" },
              { field: "switch_8", label: "Gigabit Switch, 8-voudig", aantalField: "switch_8_aantal" },
              { field: "switch_8poe", label: "Gigabit Switch, 8-voudig PoE", aantalField: "switch_8poe_aantal" },
            ] as any,
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-500">Anders:</span>
              <input type="text" placeholder="Omschrijving" {...register("switch_anders")}
                className="h-7 flex-1 rounded border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
            </div>
            )}
          </Vraag>
        </Sectie>

        <Sectie nummer="4." titel="UTP kabel getrokken?">
          <Vraag label="Heb je extra UTP kabel getrokken?">
            {jaNeeCheckboxen("utpGetrokken", [
              { field: "utp_type2", label: "Type 2 (tot 20 meter)", aantalField: "utp_type2_aantal" },
              { field: "utp_type3", label: "Type 3 (tot 30 meter)", aantalField: "utp_type3_aantal" },
              { field: "utp_type4", label: "Type 4 (tot 40 meter)", aantalField: "utp_type4_aantal" },
              { field: "utp_type5", label: "Type 5 (tot 50 meter)", aantalField: "utp_type5_aantal" },
              { field: "utp_type6", label: "Type 6 (tot 60 meter)", aantalField: "utp_type6_aantal" },
              { field: "utp_type7", label: "Type 7 (tot 70 meter)", aantalField: "utp_type7_aantal" },
            ] as any)}
          </Vraag>
        </Sectie>

        <Sectie nummer="5." titel="Stroomkabel getrokken?">
          <Vraag label="Heb je extra stroomkabel getrokken?">
            {jaNeeCheckboxen("stroomkabel", [
              { field: "stroom_type1", label: "Type 1 (tot 10 meter)", aantalField: "stroom_type1_aantal" },
              { field: "stroom_type2", label: "Type 2 (tot 20 meter)", aantalField: "stroom_type2_aantal" },
              { field: "stroom_type3", label: "Type 3 (tot 30 meter)", aantalField: "stroom_type3_aantal" },
            ] as any)}
          </Vraag>
        </Sectie>

        <Sectie nummer="6." titel="Verlengsnoeren (stekkerdozen) gebruikt?">
          <Vraag label="Heb je verlengsnoeren (stekkerdozen) gebruikt?">
            {jaNeeCheckboxen("verlengsnoeren", [
              { field: "verleng_15", label: "3-voudig, 1,5 meter", aantalField: "verleng_15_aantal" },
              { field: "verleng_3", label: "3-voudig, 3 meter", aantalField: "verleng_3_aantal" },
              { field: "verleng_5", label: "3-voudig, 5 meter", aantalField: "verleng_5_aantal" },
            ] as any)}
          </Vraag>
        </Sectie>

        <Sectie nummer="7." titel="Besturing & Audio">
          <Vraag label="Heb je extra seriële en/of USB speakers gebruikt?">
            {jaNeeCheckboxen("besturingAudio", [
              { field: "audio_rs232_1m", label: "RS232 kabel, 1 meter", aantalField: "audio_rs232_1m_aantal" },
              { field: "audio_rs232_5m", label: "RS232 kabel, 5 meter", aantalField: "audio_rs232_5m_aantal" },
              { field: "audio_rs232_10m", label: "RS232 kabel, 10 meter", aantalField: "audio_rs232_10m_aantal" },
              { field: "audio_usb", label: "USB Speaker", aantalField: "audio_usb_aantal" },
            ] as any)}
          </Vraag>
        </Sectie>

        <Sectie nummer="8." titel="Multicast set">
          <Vraag label="Heb je gebruik gemaakt van een multicast set?">
            <div className="space-y-2">
              {jaNeeCtrl("multicastSet")}
              {watch("multicastSet") === "ja" && (
                <div className="ml-1 border-l-2 border-green-300 pl-3 pt-1 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-600 mb-1 block">Zenders</label>
                    <input type="number" min="0" placeholder="0" {...register("multi_zenders")}
                      className="h-8 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 mb-1 block">Ontvangers</label>
                    <input type="number" min="0" placeholder="0" {...register("multi_ontvangers")}
                      className="h-8 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  </div>
                </div>
              )}
            </div>
          </Vraag>
        </Sectie>

        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">Opmerkingen materialen</label>
          <MDBTextarea placeholder="Opmerkingen over gebruikte materialen..." rows={2} {...register("opmerkingen_materialen")} />
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-800">Checklist</h2>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-1">
          <Vraag label="1. Is de installatie werkend opgeleverd?">{jaNeeCtrl("check1_werkend")}</Vraag>
          <Vraag label="2. Is de hardware aangesloten op het lichtnet of een ander schakelstroompunt dat handmatig uit te zetten is?">
            <Controller control={control} name="check2_lichtnet"
              render={({ field }) => (
                <JaNeeToggle value={field.value as JaNee} onChange={field.onChange}
                  opties={[
                    { key: "ja", label: "Ja", cls: field.value === "ja" ? "bg-green-500 text-white border-green-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                    { key: "nee", label: "Nee", cls: field.value === "nee" ? "bg-red-500 text-white border-red-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                    { key: "onbekend", label: "Onbekend", cls: field.value === "onbekend" ? "bg-orange-400 text-white border-orange-400" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                  ]} />
              )} />
          </Vraag>

          {/* WiFi — Ja=oranje, Nee=groen */}
          <Vraag label="3. WiFi verbinding van toepassing?">
            <div className="space-y-3">
              {jaNeeCtrl("check3_wifi", "bg-orange-400 text-white border-orange-400", "bg-green-500 text-white border-green-500")}
              {watch("check3_wifi") === "ja" && (
                <div className="ml-1 border-l-2 border-orange-300 pl-3">
                  <p className="text-xs font-medium text-slate-600 mb-1">Is de WiFi verbinding sterk genoeg?</p>
                  <Controller control={control} name="check3_wifi_kwaliteit"
                    render={({ field }) => (
                      <div className="flex gap-2">
                        {[
                          { key: "goed", label: "Goed", cls: field.value === "goed" ? "bg-green-500 text-white border-green-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                          { key: "matig", label: "Matig", cls: field.value === "matig" ? "bg-orange-400 text-white border-orange-400" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                          { key: "slecht", label: "Slecht", cls: field.value === "slecht" ? "bg-red-500 text-white border-red-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                        ].map(opt => (
                          <button key={opt.key} type="button"
                            onClick={() => field.onChange(field.value === opt.key ? "" : opt.key)}
                            className={`rounded-md border px-3 py-1 text-sm font-medium transition-all ${opt.cls}`}>
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )} />
                </div>
              )}
            </div>
          </Vraag>

          <Vraag label="4. Zijn de schermen gekoppeld aan Remote Services?">
            <Controller control={control} name="check4_remote"
              render={({ field }) => (
                <JaNeeToggle value={field.value as JaNee} onChange={field.onChange}
                  opties={[
                    { key: "ja", label: "Ja", cls: field.value === "ja" ? "bg-green-500 text-white border-green-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                    { key: "nee", label: "Nee", cls: field.value === "nee" ? "bg-red-500 text-white border-red-500" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                    { key: "nvt", label: "n.v.t.", cls: field.value === "nvt" ? "bg-slate-400 text-white border-slate-400" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50" },
                  ]} />
              )} />
          </Vraag>

          {/* Locatie mediaplayer — per optie een aantal */}
          <Vraag label="5. Wat is de locatie van de mediaplayer(s)?">
            <Controller control={control} name="check5_locatie"
              render={({ field }) => (
                <div className="space-y-2">
                  {([
                    { key: "Achter het scherm", aantalField: "check5_achter_aantal" as const },
                    { key: "In de patchkast", aantalField: "check5_patchkast_aantal" as const },
                    { key: "Boven het plafond", aantalField: "check5_plafond_aantal" as const },
                    { key: "Kiosk", aantalField: "check5_kiosk_aantal" as const },
                    { key: "Anders", aantalField: "check5_anders_aantal" as const },
                  ]).map(({ key, aantalField }) => {
                    const isChecked = field.value.includes(key);
                    return (
                      <div key={key} className={`flex items-center gap-3 rounded-lg border p-2.5 transition-all ${isChecked ? "border-blue-300 bg-blue-50" : "border-slate-200"}`}>
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                            checked={isChecked}
                            onChange={() => field.onChange(isChecked ? field.value.filter((v: string) => v !== key) : [...field.value, key])} />
                          <span className="text-sm text-slate-700">{key}</span>
                        </label>
                        {isChecked && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-xs text-slate-500">Aantal:</span>
                            <input type="number" min="1" placeholder="0" {...register(aantalField)}
                              className="h-7 w-16 rounded border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )} />
          </Vraag>

          <Vraag label="6. Afvalverwijdering?">{jaNeeCtrl("check6_afval", "bg-red-500 text-white border-red-500", "bg-green-500 text-white border-green-500")}</Vraag>
        </div>
      </div>

      {/* Foto's */}
      <MDBCard padding="md">
        <MDBCardHeader title="Foto's" border />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {([
            { label: "Scherm 1", name: "fotoScherm1" },
            { label: "Scherm 2", name: "fotoScherm2" },
            { label: "Scherm 3", name: "fotoScherm3" },
            { label: "Player", name: "fotoPlayer" },
            { label: "Kiosk", name: "fotoKiosk" },
            { label: "Extra", name: "fotoExtra" },
          ] as const).map(({ label, name }) => (
            <div key={name}>
              <p className="text-xs font-medium text-slate-600 mb-1">{label}</p>
              <Controller control={control} name={name}
                render={({ field }) => <FotoKnop label={`Foto ${label.toLowerCase()}`} value={field.value} onChange={field.onChange} />} />
            </div>
          ))}
        </div>
      </MDBCard>

      {/* Handtekening */}
      <MDBCard padding="md">
        <MDBCardHeader title="Handtekening" description="Ondertekend door contactpersoon" border />
        <div className="space-y-3">
          <MDBInput label="Ondertekend door" placeholder="Naam contactpersoon" {...register("handtekeningNaam")} />
          <Controller control={control} name="handtekening"
            render={({ field }) => (
              <MDBSignature
                label={watch("handtekeningNaam") ? `Handtekening ${watch("handtekeningNaam")}` : "Handtekening contactpersoon"}
                value={field.value} onChange={field.onChange} />
            )} />
        </div>
      </MDBCard>

      <div className="flex justify-end gap-3 pb-6">
        <MDBButton variant="secondary" type="button" onClick={() => router.back()}>Annuleren</MDBButton>
        <MDBButton type="submit" leftIcon={<Send />} isLoading={isSubmitting}>Opleverdocument opslaan</MDBButton>
      </div>
    </form>
  );
}

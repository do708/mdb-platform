"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Save, Settings, FileText, Upload, Database, Shield } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBSelect, MDBCheckbox } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";
import { MDBDivider } from "@/components/ui/MDBComponents";

interface SettingRow {
  id: string;
  key: string;
  value: string;
  type: string;
  group: string;
  label: string | null;
}

interface SettingsClientProps {
  initialSettings: SettingRow[];
}

const GROUP_META: Record<string, { label: string; icon: React.ReactNode; description: string }> = {
  general: { label: "Algemeen", icon: <Settings />, description: "Algemene platforminstellingen" },
  workorders: { label: "Werkbonnen", icon: <FileText />, description: "Standaardwaarden en gedrag voor werkbonnen" },
  pdf: { label: "PDF", icon: <FileText />, description: "PDF generatie en opmaak" },
  uploads: { label: "Uploads", icon: <Upload />, description: "Bestandsupload limieten en typen" },
  backup: { label: "Backup", icon: <Database />, description: "Automatische backup configuratie" },
  security: { label: "Beveiliging", icon: <Shield />, description: "Sessie en beveiligingsinstellingen" },
};

export function SettingsClient({ initialSettings }: SettingsClientProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  const grouped = settings.reduce<Record<string, SettingRow[]>>((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s);
    return acc;
  }, {});

  const updateSetting = async (key: string, value: string) => {
    setSaving((s) => ({ ...s, [key]: true }));
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error("Opslaan mislukt"); return; }
      setSettings((prev) => prev.map((s) => s.key === key ? { ...s, value } : s));
      toast.success("Instelling opgeslagen");
    } catch { toast.error("Verbindingsfout"); }
    finally { setSaving((s) => ({ ...s, [key]: false })); }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instellingen"
        description="Platformconfiguratie en beheer"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Navigation */}
        <div className="lg:col-span-1">
          <nav className="space-y-1 sticky top-6">
            {Object.entries(GROUP_META).map(([group, meta]) => (
              <a
                key={group}
                href={`#${group}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors [&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-slate-400"
              >
                {meta.icon}
                {meta.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Settings panels */}
        <div className="lg:col-span-2 space-y-6">
          {Object.entries(grouped).map(([group, groupSettings]) => {
            const meta = GROUP_META[group];
            return (
              <MDBCard key={group} padding="md" id={group}>
                <MDBCardHeader
                  title={meta?.label ?? group}
                  description={meta?.description}
                  border
                />
                <div className="space-y-5">
                  {groupSettings.map((setting) => (
                    <SettingField
                      key={setting.key}
                      setting={setting}
                      onSave={updateSetting}
                      isSaving={saving[setting.key] ?? false}
                    />
                  ))}
                </div>
              </MDBCard>
            );
          })}

          {/* Danger zone */}
          <MDBCard padding="md" className="border-danger-200">
            <MDBCardHeader title="Gevarenzone" description="Onomkeerbare acties — ga voorzichtig te werk" border />
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-danger-200 bg-danger-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-danger-800">Alle cache wissen</p>
                  <p className="text-xs text-danger-600">Wist alle gecachte data en sessies</p>
                </div>
                <MDBButton variant="danger-ghost" size="sm">Wissen</MDBButton>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-danger-200 bg-danger-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-danger-800">Handmatige backup</p>
                  <p className="text-xs text-danger-600">Maak direct een backup van de database</p>
                </div>
                <MDBButton variant="secondary" size="sm">Backup maken</MDBButton>
              </div>
            </div>
          </MDBCard>
        </div>
      </div>
    </div>
  );
}

function SettingField({
  setting,
  onSave,
  isSaving,
}: {
  setting: SettingRow;
  onSave: (key: string, value: string) => Promise<void>;
  isSaving: boolean;
}) {
  const [value, setValue] = useState(setting.value);
  const isDirty = value !== setting.value;

  if (setting.type === "boolean") {
    return (
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700">{setting.label ?? setting.key}</p>
          <p className="text-xs text-slate-400 font-mono">{setting.key}</p>
        </div>
        <div className="flex items-center gap-2">
          <MDBCheckbox
            checked={value === "true"}
            onChange={(e) => {
              const v = e.target.checked ? "true" : "false";
              setValue(v);
              onSave(setting.key, v);
            }}
          />
        </div>
      </div>
    );
  }

  if (setting.key.includes("paper_size")) {
    return (
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">{setting.label ?? setting.key}</label>
        <div className="flex gap-2">
          <MDBSelect
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1"
          >
            <option value="A4">A4</option>
            <option value="Letter">Letter</option>
            <option value="Legal">Legal</option>
          </MDBSelect>
          {isDirty && (
            <MDBButton size="sm" leftIcon={<Save />} isLoading={isSaving} onClick={() => onSave(setting.key, value)}>
              Opslaan
            </MDBButton>
          )}
        </div>
        <p className="text-xs text-slate-400 font-mono">{setting.key}</p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-slate-700">{setting.label ?? setting.key}</label>
      <div className="flex gap-2">
        <MDBInput
          value={value}
          onChange={(e) => setValue(e.target.value)}
          type={setting.type === "number" ? "number" : "text"}
          className="flex-1"
          onKeyDown={(e) => e.key === "Enter" && isDirty && onSave(setting.key, value)}
        />
        {isDirty && (
          <MDBButton size="sm" leftIcon={<Save />} isLoading={isSaving} onClick={() => onSave(setting.key, value)}>
            Opslaan
          </MDBButton>
        )}
      </div>
      <p className="text-xs text-slate-400 font-mono">{setting.key}</p>
    </div>
  );
}

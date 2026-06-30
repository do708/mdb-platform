"use client";

import { useState } from "react";
import { useFieldArray, type Control } from "react-hook-form";
import { Plus, Trash2, Package, Search } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import type { CreateWorkOrderInput } from "@/lib/validations/workorder";

// Vooraf gedefinieerde materialen — alfabetisch gesorteerd
const PRESET_MATERIALS: { name: string; unit: string; defaultQty: number }[] = [
  { name: "1x2 HDMI switch", unit: "stuks", defaultQty: 1 },
  { name: "1x4 HDMI switch", unit: "stuks", defaultQty: 1 },
  { name: "3V tafelcontactdoos", unit: "stuks", defaultQty: 1 },
  { name: "Contra stekker", unit: "stuks", defaultQty: 1 },
  { name: "Giga switch 5 ports", unit: "stuks", defaultQty: 1 },
  { name: "Giga switch 8 ports", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 1 mtr", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 2 mtr", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 3 mtr", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 5 mtr", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 7 mtr", unit: "stuks", defaultQty: 1 },
  { name: "HDMI kabel 10 mtr", unit: "stuks", defaultQty: 1 },
  { name: "P25 kabelgoot", unit: "meter", defaultQty: 1 },
  { name: "Patchkabel 1 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Patchkabel 2 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Patchkabel 3 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Patchkabel 5 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Patchkabel 7,5 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Patchkabel 10 mtr", unit: "stuks", defaultQty: 1 },
  { name: "Stekker", unit: "stuks", defaultQty: 1 },
  { name: "Tafelcontactdoos compleet 1,5 mtr 3-voudig", unit: "stuks", defaultQty: 1 },
  { name: "Tafelcontactdoos compleet 3 mtr 3-voudig", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 10 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 20 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 30 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 40 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 50 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 60 mtr", unit: "stuks", defaultQty: 1 },
  { name: "UTP kabel 70 mtr", unit: "stuks", defaultQty: 1 },
  { name: "VMVL kabel", unit: "meter", defaultQty: 1 },
  { name: "YMVK kabel", unit: "meter", defaultQty: 1 },
];

interface MaterialsTableProps {
  control: Control<CreateWorkOrderInput>;
  disabled?: boolean;
}

export function MaterialsTable({ control, disabled }: MaterialsTableProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "materials" });
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const filtered = PRESET_MATERIALS.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const addMaterial = (preset: { name: string; unit: string; defaultQty: number }) => {
    // Controleer of al toegevoegd
    const existing = fields.findIndex((f) => f.name === preset.name);
    if (existing >= 0) return; // al in lijst
    append({
      name: preset.name,
      quantity: preset.defaultQty,
      unit: preset.unit,
      notes: "",
      fromStock: true,
    });
  };

  const isAdded = (name: string) => fields.some((f) => f.name === name);

  return (
    <MDBCard padding="none">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <MDBCardHeader
          title="Materialen"
          description="Selecteer gebruikte materialen"
        />
        {!disabled && (
          <MDBButton
            variant="secondary"
            size="sm"
            leftIcon={<Plus />}
            type="button"
            onClick={() => setShowPicker((v) => !v)}
          >
            Materiaal toevoegen
          </MDBButton>
        )}
      </div>

      {/* Zoekpicker */}
      {showPicker && !disabled && (
        <div className="border-b border-slate-200 bg-slate-50 p-4">
          <MDBInput
            placeholder="Zoek materiaal..."
            leftIcon={<Search />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <div className="mt-3 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-400">Geen resultaten</p>
            ) : (
              filtered.map((preset) => {
                const added = isAdded(preset.name);
                return (
                  <button
                    key={preset.name}
                    type="button"
                    disabled={added}
                    onClick={() => addMaterial(preset)}
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                      added
                        ? "text-slate-300 cursor-not-allowed bg-slate-50"
                        : "text-slate-700 hover:bg-mdb-50 hover:text-mdb-700"
                    }`}
                  >
                    <span>{preset.name}</span>
                    <span className="text-xs text-slate-400 ml-2">{added ? "✓ toegevoegd" : preset.unit}</span>
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-2 flex justify-end">
            <MDBButton variant="ghost" size="sm" type="button" onClick={() => setShowPicker(false)}>
              Sluiten
            </MDBButton>
          </div>
        </div>
      )}

      {/* Geselecteerde materialen */}
      {fields.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Package className="h-8 w-8 text-slate-200" />
          <div>
            <p className="text-sm font-medium text-slate-500">Geen materialen geselecteerd</p>
            <p className="text-xs text-slate-400 mt-0.5">Klik op "Materiaal toevoegen" om te beginnen</p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Materiaal</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-28">Aantal</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-20">Eenheid</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Notitie</th>
                {!disabled && <th className="w-10 px-3 py-2.5" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fields.map((field, index) => (
                <tr key={field.id} className="bg-white hover:bg-slate-50/50">
                  <td className="px-4 py-2.5 font-medium text-slate-800">{field.name}</td>
                  <td className="px-3 py-2">
                    <MDBInput
                      type="number"
                      min="0"
                      step="1"
                      {...control.register(`materials.${index}.quantity`, { valueAsNumber: true })}
                      disabled={disabled}
                      className="h-8 w-24 text-sm"
                    />
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 text-xs">{field.unit}</td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Optionele notitie"
                      {...control.register(`materials.${index}.notes`)}
                      disabled={disabled}
                      className="h-8 text-xs"
                    />
                  </td>
                  {!disabled && (
                    <td className="px-3 py-2">
                      <MDBButton
                        variant="danger-ghost"
                        size="icon-xs"
                        type="button"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </MDBButton>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </MDBCard>
  );
}

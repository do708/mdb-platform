"use client";

import { useFieldArray, type Control } from "react-hook-form";
import { Plus, Trash2, Server } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import type { CreateWorkOrderInput } from "@/lib/validations/workorder";

interface HardwareTableProps {
  control: Control<CreateWorkOrderInput>;
  disabled?: boolean;
}

export function HardwareTable({ control, disabled }: HardwareTableProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "hardware" });

  const addRow = () => {
    append({
      name: "",
      brand: "",
      model: "",
      serialNumber: "",
      quantity: 1,
      location: "",
      notes: "",
      isInstalled: false,
      isReplaced: false,
    });
  };

  return (
    <MDBCard padding="none">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <MDBCardHeader
          title="Hardware"
          description="Geïnstalleerde of vervangen hardware met serienummers"
        />
        {!disabled && (
          <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} type="button" onClick={addRow}>
            Hardware toevoegen
          </MDBButton>
        )}
      </div>

      {fields.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Server className="h-8 w-8 text-slate-200" />
          <div>
            <p className="text-sm font-medium text-slate-500">Geen hardware geregistreerd</p>
            <p className="text-xs text-slate-400 mt-0.5">Voeg hardware toe om te beginnen</p>
          </div>
          {!disabled && (
            <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} type="button" onClick={addRow}>
              Hardware toevoegen
            </MDBButton>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-[160px]">Naam / Omschrijving</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Merk</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Model</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-[150px]">Serienummer</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-16">Aantal</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-20">Geïnst.</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-20">Verv.</th>
                {!disabled && <th className="w-10 px-3 py-2.5" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fields.map((field, index) => (
                <tr key={field.id} className="bg-white hover:bg-slate-50/50">
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Naam *"
                      {...control.register(`hardware.${index}.name`)}
                      disabled={disabled}
                      className="h-8 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Bijv. Samsung"
                      {...control.register(`hardware.${index}.brand`)}
                      disabled={disabled}
                      className="h-8 w-28 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Modelnummer"
                      {...control.register(`hardware.${index}.model`)}
                      disabled={disabled}
                      className="h-8 w-32 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="S/N"
                      {...control.register(`hardware.${index}.serialNumber`)}
                      disabled={disabled}
                      className="h-8 font-mono text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      type="number"
                      min="1"
                      {...control.register(`hardware.${index}.quantity`, { valueAsNumber: true })}
                      disabled={disabled}
                      className="h-8 w-16 text-xs text-center"
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <MDBCheckbox
                      {...control.register(`hardware.${index}.isInstalled`)}
                      disabled={disabled}
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <MDBCheckbox
                      {...control.register(`hardware.${index}.isReplaced`)}
                      disabled={disabled}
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

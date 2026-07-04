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

function HardwareKaart({ field, index, register, onRemove, disabled }: any) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">
          {field.name || `Hardware ${index + 1}`}
        </span>
        {!disabled && (
          <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </MDBButton>
        )}
      </div>
      <MDBInput label="Naam / Omschrijving *" placeholder="Bijv. Samsung scherm" {...register(`hardware.${index}.name`)} disabled={disabled} />
      <div className="grid grid-cols-2 gap-3">
        <MDBInput label="Merk" placeholder="Bijv. Samsung" {...register(`hardware.${index}.brand`)} disabled={disabled} />
        <MDBInput label="Model" placeholder="Modelnummer" {...register(`hardware.${index}.model`)} disabled={disabled} />
      </div>
      <MDBInput label="Serienummer" placeholder="S/N" {...register(`hardware.${index}.serialNumber`)} disabled={disabled} className="font-mono" />
      <div className="grid grid-cols-2 gap-3">
        <MDBInput label="Aantal" type="number" min="1" {...register(`hardware.${index}.quantity`, { valueAsNumber: true })} disabled={disabled} />
        <div className="flex gap-4 items-end pb-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <MDBCheckbox {...register(`hardware.${index}.isInstalled`)} disabled={disabled} />
            <span className="text-sm text-slate-700">Geïnst.</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <MDBCheckbox {...register(`hardware.${index}.isReplaced`)} disabled={disabled} />
            <span className="text-sm text-slate-700">Verv.</span>
          </label>
        </div>
      </div>
    </div>
  );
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

  const register = control.register;

  return (
    <MDBCard padding="none">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <MDBCardHeader title="Hardware" description="Geïnstalleerde of vervangen hardware met serienummers" />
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
        <>
          {/* Mobiel: kaartjes */}
          <div className="md:hidden p-4 space-y-3">
            {fields.map((field, index) => (
              <HardwareKaart
                key={field.id}
                field={field}
                index={index}
                register={register}
                onRemove={() => remove(index)}
                disabled={disabled}
              />
            ))}
          </div>

          {/* Desktop: tabel */}
          <div className="hidden md:block overflow-x-auto">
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
                    <td className="px-3 py-2"><MDBInput placeholder="Naam *" {...control.register(`hardware.${index}.name`)} disabled={disabled} className="h-8 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput placeholder="Bijv. Samsung" {...control.register(`hardware.${index}.brand`)} disabled={disabled} className="h-8 w-28 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput placeholder="Modelnummer" {...control.register(`hardware.${index}.model`)} disabled={disabled} className="h-8 w-32 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput placeholder="S/N" {...control.register(`hardware.${index}.serialNumber`)} disabled={disabled} className="h-8 font-mono text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="number" min="1" {...control.register(`hardware.${index}.quantity`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-16 text-xs text-center" /></td>
                    <td className="px-3 py-2 text-center"><MDBCheckbox {...control.register(`hardware.${index}.isInstalled`)} disabled={disabled} /></td>
                    <td className="px-3 py-2 text-center"><MDBCheckbox {...control.register(`hardware.${index}.isReplaced`)} disabled={disabled} /></td>
                    {!disabled && (
                      <td className="px-3 py-2">
                        <MDBButton variant="danger-ghost" size="icon-xs" type="button" onClick={() => remove(index)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </MDBButton>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </MDBCard>
  );
}

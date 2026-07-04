"use client";

import { useFieldArray, type Control } from "react-hook-form";
import { Plus, Trash2, Clock } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import type { CreateWorkOrderInput } from "@/lib/validations/workorder";

interface HoursTableProps {
  control: Control<CreateWorkOrderInput>;
  disabled?: boolean;
}

function UrenRij({ control, index, onRemove, disabled }: {
  control: Control<CreateWorkOrderInput>;
  index: number;
  onRemove: () => void;
  disabled?: boolean;
}) {
  const { register, watch } = { register: control.register, watch: control._getWatch() as any };
  const betaald = control._getWatch()(`hours.${index}.betaaldParkeren`);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 md:hidden">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">Tijdsregistratie {index + 1}</span>
        {!disabled && (
          <button type="button" onClick={onRemove} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <MDBInput type="date" label="Datum" {...control.register(`hours.${index}.date`)} disabled={disabled} />
      <div className="grid grid-cols-2 gap-3">
        <MDBInput type="time" label="Van" {...control.register(`hours.${index}.startTime`)} disabled={disabled} />
        <MDBInput type="time" label="Tot" {...control.register(`hours.${index}.endTime`)} disabled={disabled} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <MDBInput type="number" step="0.5" min="0" max="24" label="Uren" {...control.register(`hours.${index}.hoursWorked`, { valueAsNumber: true })} disabled={disabled} />
        <MDBInput type="number" step="0.5" min="0" label="Reistijd" {...control.register(`hours.${index}.travelTime`, { valueAsNumber: true })} disabled={disabled} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <MDBInput type="number" min="0" label="KM" {...control.register(`hours.${index}.kilometers`, { valueAsNumber: true })} disabled={disabled} />
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">Hotel</label>
          <input type="checkbox" className="h-5 w-5 rounded border-slate-300" {...control.register(`hours.${index}.hotel`)} disabled={disabled} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700 mb-1.5 block">Betaald parkeren</label>
        <div className="flex items-center gap-3">
          <input type="checkbox" className="h-5 w-5 rounded border-slate-300" {...control.register(`hours.${index}.betaaldParkeren`)} disabled={disabled} />
          <MDBInput type="number" min="0" step="0.01" placeholder="€ bedrag" {...control.register(`hours.${index}.parkerenBedrag`, { valueAsNumber: true })} disabled={disabled} className="h-9 w-28" />
        </div>
      </div>
    </div>
  );
}

export function HoursTable({ control, disabled }: HoursTableProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "hours" });

  const addRow = () => {
    const today = typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : "";
    append({
      date: today,
      startTime: "08:00",
      endTime: "17:00",
      hoursWorked: 8,
      travelTime: 0,
      kilometers: 0,
      hotel: false,
      betaaldParkeren: false,
      notes: "",
    });
  };

  return (
    <MDBCard padding="none">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <MDBCardHeader title="Uren & reiskosten" description="Gewerkte uren, reistijd en kilometers" />
        {!disabled && (
          <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} onClick={addRow} type="button">
            Rij toevoegen
          </MDBButton>
        )}
      </div>

      {fields.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Clock className="h-8 w-8 text-slate-200" />
          <p className="text-sm font-medium text-slate-500">Geen uren geregistreerd</p>
          {!disabled && (
            <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} onClick={addRow} type="button">
              Eerste rij toevoegen
            </MDBButton>
          )}
        </div>
      ) : (
        <>
          {/* Mobiel: kaartjes */}
          {fields.map((field, index) => (
            <div key={field.id} className="md:hidden p-4 border-b border-slate-100 last:border-0">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">Dag {index + 1}</span>
                  {!disabled && (
                    <button type="button" onClick={() => remove(index)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <MDBInput type="date" label="Datum" {...control.register(`hours.${index}.date`)} disabled={disabled} />
                <div className="grid grid-cols-2 gap-3">
                  <MDBInput type="time" label="Van" {...control.register(`hours.${index}.startTime`)} disabled={disabled} />
                  <MDBInput type="time" label="Tot" {...control.register(`hours.${index}.endTime`)} disabled={disabled} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <MDBInput type="number" step="0.5" min="0" max="24" label="Uren" {...control.register(`hours.${index}.hoursWorked`, { valueAsNumber: true })} disabled={disabled} />
                  <MDBInput type="number" step="0.5" min="0" label="Reistijd" {...control.register(`hours.${index}.travelTime`, { valueAsNumber: true })} disabled={disabled} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <MDBInput type="number" min="0" label="KM" {...control.register(`hours.${index}.kilometers`, { valueAsNumber: true })} disabled={disabled} />
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">Hotel</label>
                    <input type="checkbox" className="h-5 w-5 rounded border-slate-300" {...control.register(`hours.${index}.hotel`)} disabled={disabled} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">Betaald parkeren</label>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 rounded border-slate-300" {...control.register(`hours.${index}.betaaldParkeren`)} disabled={disabled} />
                    <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
                      <span className="px-2.5 py-2 text-sm text-slate-500 bg-slate-50 border-r border-slate-200">€</span>
                      <input type="number" min="0" step="0.01" placeholder="0,00" {...control.register(`hours.${index}.parkerenBedrag`, { valueAsNumber: true })} disabled={disabled} className="h-9 w-24 px-2 text-sm focus:outline-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Desktop: tabel */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Datum</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Van</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Tot</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Uren</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Reistijd</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">KM</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Hotel</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Parkeren</th>
                  {!disabled && <th className="w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fields.map((field, index) => (
                  <tr key={field.id} className="bg-white hover:bg-slate-50/50">
                    <td className="px-3 py-2"><MDBInput type="date" {...control.register(`hours.${index}.date`)} disabled={disabled} className="h-8 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="time" {...control.register(`hours.${index}.startTime`)} disabled={disabled} className="h-8 w-24 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="time" {...control.register(`hours.${index}.endTime`)} disabled={disabled} className="h-8 w-24 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="number" step="0.5" min="0" max="24" {...control.register(`hours.${index}.hoursWorked`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-20 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="number" step="0.5" min="0" {...control.register(`hours.${index}.travelTime`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-20 text-xs" /></td>
                    <td className="px-3 py-2"><MDBInput type="number" min="0" {...control.register(`hours.${index}.kilometers`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-24 text-xs" /></td>
                    <td className="px-3 py-2 text-center"><input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...control.register(`hours.${index}.hotel`)} disabled={disabled} /></td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...control.register(`hours.${index}.betaaldParkeren`)} disabled={disabled} />
                        <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
                          <span className="px-2 py-1 text-xs text-slate-500 bg-slate-50 border-r border-slate-200">€</span>
                          <input type="number" min="0" step="0.01" placeholder="0,00" {...control.register(`hours.${index}.parkerenBedrag`, { valueAsNumber: true })} disabled={disabled} className="h-7 w-16 px-2 text-xs focus:outline-none" />
                        </div>
                      </div>
                    </td>
                    {!disabled && (
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => remove(index)} className="p-1 rounded text-slate-400 hover:text-red-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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

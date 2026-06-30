"use client";

import { useFieldArray, type Control, useWatch } from "react-hook-form";
import { Plus, Trash2, Clock } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import type { CreateWorkOrderInput } from "@/lib/validations/workorder";

interface HoursTableProps {
  control: Control<CreateWorkOrderInput>;
  disabled?: boolean;
}

function ParkerenCell({ control, index, disabled }: { control: Control<CreateWorkOrderInput>; index: number; disabled?: boolean }) {
  const betaald = useWatch({ control, name: `hours.${index}.betaaldParkeren` });
  return (
    <div className="flex items-center gap-2 min-w-[140px]">
      <MDBCheckbox
        {...control.register(`hours.${index}.betaaldParkeren`)}
        disabled={disabled}
        title="Betaald parkeren"
      />
      {betaald && (
        <MDBInput
          type="number"
          min="0"
          step="0.01"
          placeholder="€"
          {...control.register(`hours.${index}.parkerenBedrag`, { valueAsNumber: true })}
          disabled={disabled}
          className="h-7 w-20 text-xs"
        />
      )}
    </div>
  );
}

export function HoursTable({ control, disabled }: HoursTableProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "hours" });

  const addRow = () => {
    append({
      date: new Date().toISOString().split("T")[0],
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
          <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} onClick={addRow}>
            Rij toevoegen
          </MDBButton>
        )}
      </div>

      {fields.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Clock className="h-8 w-8 text-slate-200" />
          <div>
            <p className="text-sm font-medium text-slate-500">Geen uren geregistreerd</p>
            <p className="text-xs text-slate-400 mt-0.5">Voeg een rij toe om te beginnen</p>
          </div>
          {!disabled && (
            <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} onClick={addRow}>
              Eerste rij toevoegen
            </MDBButton>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Datum</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Van</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Tot</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Uren</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Reistijd</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">KM</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Hotel</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Parkeren</th>
                {!disabled && <th className="w-10 px-3 py-2.5" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fields.map((field, index) => (
                <tr key={field.id} className="bg-white hover:bg-slate-50/50">
                  <td className="px-3 py-2">
                    <MDBInput type="date" {...control.register(`hours.${index}.date`)} disabled={disabled} className="h-8 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput type="time" {...control.register(`hours.${index}.startTime`)} disabled={disabled} className="h-8 w-24 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput type="time" {...control.register(`hours.${index}.endTime`)} disabled={disabled} className="h-8 w-24 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput type="number" step="0.5" min="0" max="24" {...control.register(`hours.${index}.hoursWorked`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-20 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput type="number" step="0.5" min="0" {...control.register(`hours.${index}.travelTime`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-20 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput type="number" min="0" {...control.register(`hours.${index}.kilometers`, { valueAsNumber: true })} disabled={disabled} className="h-8 w-24 text-xs" />
                  </td>
                  <td className="px-3 py-2">
                    <MDBCheckbox {...control.register(`hours.${index}.hotel`)} disabled={disabled} />
                  </td>
                  <td className="px-3 py-2">
                    <ParkerenCell control={control} index={index} disabled={disabled} />
                  </td>
                  {!disabled && (
                    <td className="px-3 py-2">
                      <MDBButton variant="danger-ghost" size="icon-xs" onClick={() => remove(index)} type="button">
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

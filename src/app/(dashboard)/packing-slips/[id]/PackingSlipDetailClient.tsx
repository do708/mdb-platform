"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Check, FileDown } from "lucide-react";
import toast from "react-hot-toast";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBBadge } from "@/components/ui/MDBComponents";
import { MDBConfirm } from "@/components/ui/MDBModal";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, formatNumber, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";
import type { PackingSlipStatus } from "@/types";

const UNITS = ["pcs", "m", "m2", "kg", "L", "rol", "doos", "set"];

interface PackingSlipItem {
  id: string;
  name: string;
  articleCode: string | null;
  quantity: number;
  unit: string;
  serialNumber: string | null;
  notes: string | null;
  isChecked: boolean;
  sortOrder: number;
}

interface PackingSlipDetailClientProps {
  packingSlip: {
    id: string;
    slipNumber: string;
    status: PackingSlipStatus;
    projectName: string;
    projectNumber: string | null;
    deliveryDate: Date | null;
    deliveryAddress: string | null;
    notes: string | null;
    createdAt: Date;
    customer: { id: string; code: string; displayName: string; address: string | null; city: string | null };
    createdBy: { id: string; name: string | null };
    items: PackingSlipItem[];
    auditLog: { id: string; action: string; description: string | null; createdAt: Date; user: { id: string; name: string | null } | null }[];
  };
  currentUserId: string;
}

const STATUS_TRANSITIONS: Record<PackingSlipStatus, PackingSlipStatus[]> = {
  DRAFT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: ["DRAFT"],
};

export function PackingSlipDetailClient({ packingSlip }: PackingSlipDetailClientProps) {
  const router = useRouter();
  const [items, setItems] = useState<PackingSlipItem[]>(packingSlip.items);
  const [newItem, setNewItem] = useState({ name: "", articleCode: "", quantity: 1, unit: "pcs", serialNumber: "", notes: "" });
  const [isAdding, setIsAdding] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState<PackingSlipStatus | null>(null);
  const [showAddRow, setShowAddRow] = useState(false);

  const availableTransitions = STATUS_TRANSITIONS[packingSlip.status] ?? [];

  const addItem = async () => {
    if (!newItem.name) { toast.error("Naam is verplicht"); return; }
    setIsAdding(true);
    try {
      const res = await fetch(`/api/packing-slips/${packingSlip.id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newItem, quantity: Number(newItem.quantity) }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error("Fout bij toevoegen"); return; }
      setItems((prev) => [...prev, result.data]);
      setNewItem({ name: "", articleCode: "", quantity: 1, unit: "pcs", serialNumber: "", notes: "" });
      setShowAddRow(false);
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsAdding(false); }
  };

  const toggleCheck = async (itemId: string, checked: boolean) => {
    try {
      await fetch(`/api/packing-slips/${packingSlip.id}/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isChecked: checked }),
      });
      setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, isChecked: checked } : i));
    } catch {}
  };

  const removeItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/packing-slips/${packingSlip.id}/items/${itemId}`, { method: "DELETE" });
      if (res.ok) setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch {}
  };

  const changeStatus = async (newStatus: PackingSlipStatus) => {
    setIsChangingStatus(true);
    try {
      const res = await fetch(`/api/packing-slips/${packingSlip.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error("Statuswijziging mislukt"); return; }
      toast.success(`Status gewijzigd naar ${STATUS_LABELS[newStatus]}`);
      router.refresh();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsChangingStatus(false); setConfirmStatus(null); }
  };

  const checkedCount = items.filter((i) => i.isChecked).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <MDBButton variant="ghost" size="icon-sm" onClick={() => router.push("/packing-slips")}>
          <ArrowLeft className="h-4 w-4" />
        </MDBButton>
        <PageHeader
          title={packingSlip.slipNumber}
          description={`${packingSlip.projectName} · ${packingSlip.customer.displayName}`}
          badge={{ label: STATUS_LABELS[packingSlip.status] ?? packingSlip.status, variant: packingSlip.status === "DELIVERED" ? "success" : packingSlip.status === "CANCELLED" ? "danger" : "primary" }}
          actions={
            <div className="flex items-center gap-2">
              {availableTransitions.length > 0 && (
                <MDBButton
                  size="sm"
                  leftIcon={<Check />}
                  onClick={() => setConfirmStatus(availableTransitions[0])}
                  isLoading={isChangingStatus}
                >
                  {STATUS_LABELS[availableTransitions[0]]}
                </MDBButton>
              )}
            </div>
          }
        />
      </div>

      {/* Info strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Klant", value: packingSlip.customer.displayName },
          { label: "Projectnummer", value: packingSlip.projectNumber ?? "—" },
          { label: "Leverdatum", value: formatDate(packingSlip.deliveryDate) },
          { label: "Voortgang", value: `${checkedCount}/${items.length} items` },
        ].map((item) => (
          <MDBCard key={item.label} padding="md">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value}</p>
          </MDBCard>
        ))}
      </div>

      {/* Items table */}
      <MDBCard padding="none">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-900">Paklijst</h3>
            <p className="text-xs text-slate-500 mt-0.5">{items.length} items · {checkedCount} afgevinkt</p>
          </div>
          {packingSlip.status === "DRAFT" && (
            <MDBButton variant="secondary" size="sm" leftIcon={<Plus />} onClick={() => setShowAddRow(true)}>
              Item toevoegen
            </MDBButton>
          )}
        </div>

        {/* Progress bar */}
        {items.length > 0 && (
          <div className="border-b border-slate-100 px-5 py-2">
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-success-500 transition-all duration-300"
                style={{ width: `${(checkedCount / items.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="w-10 px-4 py-3" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Naam</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Art.nr</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide w-24">Aantal</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Serienummer</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Notities</th>
                {packingSlip.status === "DRAFT" && <th className="w-10 px-3 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className={cn("bg-white transition-colors", item.isChecked && "bg-success-50/40")}>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={item.isChecked}
                      onChange={(e) => toggleCheck(item.id, e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-success-600 focus:ring-success-500 cursor-pointer"
                    />
                  </td>
                  <td className={cn("px-4 py-3 font-medium", item.isChecked ? "text-slate-400 line-through" : "text-slate-900")}>
                    {item.name}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-500">{item.articleCode ?? "—"}</td>
                  <td className="px-3 py-3 text-slate-700">
                    {formatNumber(Number(item.quantity), 2)} <span className="text-slate-400">{item.unit}</span>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-500">{item.serialNumber ?? "—"}</td>
                  <td className="px-3 py-3 text-xs text-slate-400">{item.notes ?? "—"}</td>
                  {packingSlip.status === "DRAFT" && (
                    <td className="px-3 py-3">
                      <MDBButton variant="danger-ghost" size="icon-xs" onClick={() => removeItem(item.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </MDBButton>
                    </td>
                  )}
                </tr>
              ))}

              {/* Add row */}
              {showAddRow && (
                <tr className="bg-mdb-50/40 border-t-2 border-mdb-200">
                  <td className="px-4 py-2" />
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Naam *"
                      value={newItem.name}
                      onChange={(e) => setNewItem((n) => ({ ...n, name: e.target.value }))}
                      className="h-8 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Art.nr"
                      value={newItem.articleCode}
                      onChange={(e) => setNewItem((n) => ({ ...n, articleCode: e.target.value }))}
                      className="h-8 w-28 text-xs font-mono"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <MDBInput
                        type="number"
                        min="0"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem((n) => ({ ...n, quantity: Number(e.target.value) }))}
                        className="h-8 w-14 text-xs"
                      />
                      <MDBSelect
                        value={newItem.unit}
                        onChange={(e) => setNewItem((n) => ({ ...n, unit: e.target.value }))}
                        className="h-8 text-xs"
                      >
                        {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                      </MDBSelect>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="S/N"
                      value={newItem.serialNumber}
                      onChange={(e) => setNewItem((n) => ({ ...n, serialNumber: e.target.value }))}
                      className="h-8 w-32 text-xs font-mono"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <MDBInput
                      placeholder="Notitie"
                      value={newItem.notes}
                      onChange={(e) => setNewItem((n) => ({ ...n, notes: e.target.value }))}
                      className="h-8 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <MDBButton variant="primary" size="icon-xs" isLoading={isAdding} onClick={addItem}>
                        <Check className="h-3.5 w-3.5" />
                      </MDBButton>
                      <MDBButton variant="ghost" size="icon-xs" onClick={() => setShowAddRow(false)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </MDBButton>
                    </div>
                  </td>
                </tr>
              )}

              {items.length === 0 && !showAddRow && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
                    Geen items in deze pakbon
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </MDBCard>

      {/* Notes */}
      {packingSlip.notes && (
        <MDBCard padding="md">
          <MDBCardHeader title="Notities" border />
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{packingSlip.notes}</p>
        </MDBCard>
      )}

      <MDBConfirm
        isOpen={!!confirmStatus}
        onClose={() => setConfirmStatus(null)}
        onConfirm={() => confirmStatus && changeStatus(confirmStatus)}
        title="Status wijzigen"
        description={`Weet u zeker dat u de status wilt wijzigen naar "${confirmStatus ? STATUS_LABELS[confirmStatus] : ""}"?`}
        confirmLabel="Bevestigen"
        variant="primary"
        isLoading={isChangingStatus}
      />
    </div>
  );
}

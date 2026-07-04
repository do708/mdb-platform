"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Edit, FileDown, CheckCircle, ArrowLeft,
  Clock, Wrench, Package, Image, Paperclip,
  StickyNote, CheckSquare, History, MoreHorizontal,
} from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBModal, MDBConfirm } from "@/components/ui/MDBModal";
import { PageHeader } from "@/components/layout/TopBar";
import { WorkOrderHistory } from "@/components/workorders/WorkOrderHistory";
import {
  cn, formatDate, formatDateTime, STATUS_LABELS,
  STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, formatNumber,
} from "@/lib/utils";
import type { WorkOrderStatus } from "@/types";

const WORKFLOW_STAPPEN = [
  { status: "NEW_REQUEST",         label: "Nieuwe aanvraag",     icon: "📩" },
  { status: "CONTACT_MADE",        label: "Contact opgenomen",   icon: "📞" },
  { status: "APPOINTMENT_PLANNED", label: "Afspraak gepland",    icon: "📅" },
  { status: "WAITING_FOR_CLIENT",  label: "Wachten op klant",    icon: "⏳" },
  { status: "SCHEDULED",           label: "Gepland",             icon: "🚛" },
  { status: "IN_PROGRESS",         label: "In uitvoering",       icon: "🔧" },
  { status: "WERKBON_MISSING",     label: "Werkbon ontbreekt",   icon: "📝" },
  { status: "WERKBON_RECEIVED",    label: "Werkbon ontvangen",   icon: "✅" },
  { status: "READY_FOR_INVOICE",   label: "Gereed voor factuur", icon: "💰" },
  { status: "INVOICED",            label: "Gefactureerd",        icon: "📤" },
  { status: "PAID",                label: "Betaald",             icon: "💳" },
];

const STATUS_TRANSITIONS: Record<WorkOrderStatus, WorkOrderStatus[]> = {
  DRAFT:                ["NEW_REQUEST", "CANCELLED"],
  NEW_REQUEST:          ["CONTACT_MADE", "CANCELLED"],
  CONTACT_MADE:         ["APPOINTMENT_PLANNED", "WAITING_FOR_CLIENT", "CANCELLED"],
  APPOINTMENT_PLANNED:  ["WAITING_FOR_CLIENT", "SCHEDULED", "CANCELLED"],
  WAITING_FOR_CLIENT:   ["APPOINTMENT_PLANNED", "SCHEDULED", "CANCELLED"],
  SCHEDULED:            ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS:          ["WERKBON_MISSING", "WERKBON_RECEIVED", "CANCELLED"],
  WERKBON_MISSING:      ["WERKBON_RECEIVED", "IN_PROGRESS"],
  WERKBON_RECEIVED:     ["READY_FOR_INVOICE"],
  READY_FOR_INVOICE:    ["INVOICED"],
  INVOICED:             ["PAID"],
  PAID:                 [],
  CANCELLED:            ["NEW_REQUEST"],
};

type Tab = "details" | "hours" | "hardware" | "materials" | "photos" | "attachments" | "notes" | "tasks" | "history";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "details", label: "Details", icon: <Wrench className="h-4 w-4" /> },
  { id: "hours", label: "Uren", icon: <Clock className="h-4 w-4" /> },
  { id: "hardware", label: "Hardware", icon: <Wrench className="h-4 w-4" /> },
  { id: "materials", label: "Materialen", icon: <Package className="h-4 w-4" /> },
  { id: "photos", label: "Foto's", icon: <Image className="h-4 w-4" /> },
  { id: "attachments", label: "Bijlagen", icon: <Paperclip className="h-4 w-4" /> },
  { id: "notes", label: "Notities", icon: <StickyNote className="h-4 w-4" /> },
  { id: "tasks", label: "Taken", icon: <CheckSquare className="h-4 w-4" /> },
  { id: "history", label: "Geschiedenis", icon: <History className="h-4 w-4" /> },
];

interface WorkOrderDetailClientProps {
  workOrder: {
    id: string;
    orderNumber: string;
    status: WorkOrderStatus;
    priority: string;
    projectName: string;
    projectLocation: string | null;
    projectAddress: string | null;
    projectCity: string | null;
    description: string | null;
    scheduledDate: Date | null;
    completedAt: Date | null;
    contactName: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
    formData: unknown;
    hasExtraWork: boolean;
    extraWorkDescription: string | null;
    clientSignature: string | null;
    engineerSignature: string | null;
    signedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    customer: { id: string; code: string; displayName: string; profile: { formSchema: unknown } | null };
    createdBy: { id: string; name: string | null; email: string };
    engineers: { isPrimary: boolean; user: { id: string; name: string | null; email: string; jobTitle: string | null } }[];
    hours: { id: string; date: Date; hoursWorked: number; travelTime: number; kilometers: number; hotel: boolean; notes: string | null }[];
    hardware: { id: string; name: string; brand: string | null; model: string | null; serialNumber: string | null; quantity: number; location: string | null; isInstalled: boolean; isReplaced: boolean }[];
    materials: { id: string; name: string; articleCode: string | null; quantity: number; unit: string; notes: string | null }[];
    attachments: { id: string; filename: string; originalName: string; size: number; path: string; createdAt: Date }[];
    photos: { id: string; filename: string; path: string; caption: string | null; sortOrder: number }[];
    tasks: { id: string; title: string; status: string; priority: string; dueDate: Date | null; assignedTo: { id: string; name: string | null } | null }[];
    internalNotes: { id: string; title: string; content: string; createdAt: Date; createdBy: { id: string; name: string | null } }[];
    auditLog: { id: string; action: string; description: string | null; createdAt: Date; user: { id: string; name: string | null } | null }[];
  };
  engineers: { id: string; name: string | null; email: string; jobTitle: string | null }[];
  currentUserId: string;
  canManage: boolean;
}

export function WorkOrderDetailClient({ workOrder, canManage, currentUserId }: WorkOrderDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("details");
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState<WorkOrderStatus | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteWorkOrder = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/workorders/${workOrder.id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout bij verwijderen"); return; }
      toast.success("Werkbon verwijderd");
      router.push("/workorders");
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsDeleting(false); }
  };

  const availableTransitions = STATUS_TRANSITIONS[workOrder.status] ?? [];

  const changeStatus = async (newStatus: WorkOrderStatus) => {
    setIsChangingStatus(true);
    try {
      const res = await fetch(`/api/workorders/${workOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        toast.error(result.error ?? "Statuswijziging mislukt");
        return;
      }
      toast.success(`Status gewijzigd naar ${STATUS_LABELS[newStatus]}`);
      router.refresh();
    } catch {
      toast.error("Verbindingsfout");
    } finally {
      setIsChangingStatus(false);
      setConfirmStatus(null);
    }
  };

  const exportPdf = async () => {
    setIsPdfLoading(true);
    try {
      const res = await fetch(`/api/pdf/${workOrder.id}`, { method: "POST" });
      if (!res.ok) { toast.error("PDF genereren mislukt"); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${workOrder.orderNumber}-${workOrder.projectName.replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("PDF genereren mislukt");
    } finally {
      setIsPdfLoading(false);
    }
  };

  const totalHours = workOrder.hours.reduce((s, h) => s + Number(h.hoursWorked), 0);
  const totalKm = workOrder.hours.reduce((s, h) => s + Number(h.kilometers), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <MDBButton
          variant="ghost"
          size="icon-sm"
          onClick={() => router.push("/workorders")}
        >
          <ArrowLeft className="h-4 w-4" />
        </MDBButton>

        <PageHeader
          title={workOrder.orderNumber}
          description={`${workOrder.projectName} · ${workOrder.customer.displayName}`}
          badge={{
            label: STATUS_LABELS[workOrder.status] ?? workOrder.status,
            variant: workOrder.status === "COMPLETED" || workOrder.status === "APPROVED"
              ? "success"
              : workOrder.status === "CANCELLED"
              ? "danger"
              : "primary",
          }}
          actions={
            <div className="flex items-center gap-2">
              {canManage && (
                <MDBButton
                  variant="secondary"
                  size="sm"
                  leftIcon={<FileDown />}
                  isLoading={isPdfLoading}
                  onClick={exportPdf}
                >
                  PDF exporteren
                </MDBButton>
              )}
              {canManage && (
                <MDBButton
                  variant="secondary"
                  size="sm"
                  leftIcon={<Edit />}
                  onClick={() => router.push(`/workorders/${workOrder.id}/edit`)}
                >
                  Bewerken
                </MDBButton>
              )}
              <MDBButton
                variant="danger-ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Verwijderen
              </MDBButton>
              {availableTransitions.length > 0 && (
                <div className="relative">
                  <MDBButton
                    size="sm"
                    leftIcon={<CheckCircle />}
                    onClick={() => setConfirmStatus(availableTransitions[0])}
                    isLoading={isChangingStatus}
                  >
                    {STATUS_LABELS[availableTransitions[0]]}
                  </MDBButton>
                </div>
              )}
            </div>
          }
        />
      </div>

      {/* Meta strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Klant", value: workOrder.customer.displayName },
          { label: "Prioriteit", value: PRIORITY_LABELS[workOrder.priority] ?? workOrder.priority },
          { label: "Gepland", value: formatDate(workOrder.scheduledDate) },
          { label: "Totaal uren", value: `${formatNumber(totalHours, 1)} uur · ${formatNumber(totalKm, 0)} km` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Workflow statusbalk */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Workflow status</p>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {WORKFLOW_STAPPEN.map((stap, idx) => {
            const stapStatussen = WORKFLOW_STAPPEN.map(s => s.status);
            const huidigIdx = stapStatussen.indexOf(workOrder.status);
            const stapIdx = stapStatussen.indexOf(stap.status);
            const isHuidig = stap.status === workOrder.status;
            const isGeweest = huidigIdx > stapIdx;
            const isKlikbaar = canManage && (
              availableTransitions.includes(stap.status as WorkOrderStatus)
            );

            return (
              <div key={stap.status} className="flex items-center shrink-0">
                <button
                  type="button"
                  disabled={!isKlikbaar}
                  onClick={() => isKlikbaar && setConfirmStatus(stap.status as WorkOrderStatus)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg px-2.5 py-2 text-center transition-all min-w-[72px]",
                    isHuidig ? "bg-mdb-600 text-white shadow-md scale-105" :
                    isGeweest ? "bg-mdb-100 text-mdb-700" :
                    isKlikbaar ? "border border-dashed border-slate-300 text-slate-500 hover:border-mdb-400 hover:text-mdb-600 cursor-pointer" :
                    "text-slate-300 cursor-default"
                  )}
                  title={isKlikbaar ? `Zet op "${stap.label}"` : stap.label}
                >
                  <span className="text-lg">{stap.icon}</span>
                  <span className="text-xs font-medium leading-tight">{stap.label}</span>
                </button>
                {idx < WORKFLOW_STAPPEN.length - 1 && (
                  <div className={cn("h-0.5 w-4 shrink-0 mx-0.5", isGeweest || isHuidig ? "bg-mdb-400" : "bg-slate-200")} />
                )}
              </div>
            );
          })}
        </div>

        {/* Snelle status knoppen voor alle mogelijke volgende stappen */}
        {availableTransitions.length > 1 && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-400 w-full">Volgende stap:</p>
            {availableTransitions.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setConfirmStatus(s)}
                className="inline-flex items-center gap-1.5 rounded-full border border-mdb-200 bg-mdb-50 px-3 py-1 text-xs font-medium text-mdb-700 hover:bg-mdb-100 transition-colors"
              >
                {WORKFLOW_STAPPEN.find(w => w.status === s)?.icon} {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        {TABS.map((tab) => {
          const count =
            tab.id === "hours" ? workOrder.hours.length :
            tab.id === "hardware" ? workOrder.hardware.length :
            tab.id === "materials" ? workOrder.materials.length :
            tab.id === "photos" ? workOrder.photos.length :
            tab.id === "attachments" ? workOrder.attachments.length :
            tab.id === "notes" ? workOrder.internalNotes.length :
            tab.id === "tasks" ? workOrder.tasks.length :
            null;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "border-mdb-600 text-mdb-700"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              )}
            >
              {tab.icon}
              {tab.label}
              {count !== null && count > 0 && (
                <span className="ml-1 rounded-full bg-slate-200 px-1.5 py-0.5 text-xs font-semibold text-slate-600">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === "details" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MDBCard padding="md">
              <MDBCardHeader title="Projectinformatie" border />
              <dl className="space-y-3">
                {[
                  { label: "Projectnaam", value: workOrder.projectName },
                  { label: "Locatie", value: workOrder.projectLocation },
                  { label: "Adres", value: [workOrder.projectAddress, workOrder.projectCity].filter(Boolean).join(", ") },
                  { label: "Omschrijving", value: workOrder.description },
                  { label: "Aangemaakt", value: formatDateTime(workOrder.createdAt) },
                  { label: "Voltooid", value: workOrder.completedAt ? formatDateTime(workOrder.completedAt) : "—" },
                ].map((item) => item.value && (
                  <div key={item.label} className="flex gap-3">
                    <dt className="w-28 shrink-0 text-xs font-medium text-slate-500">{item.label}</dt>
                    <dd className="text-sm text-slate-800">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </MDBCard>

            <div className="space-y-4">
              <MDBCard padding="md">
                <MDBCardHeader title="Contactpersoon" border />
                <dl className="space-y-3">
                  {[
                    { label: "Naam", value: workOrder.contactName },
                    { label: "Telefoon", value: workOrder.contactPhone },
                    { label: "E-mail", value: workOrder.contactEmail },
                  ].map((item) => item.value && (
                    <div key={item.label} className="flex gap-3">
                      <dt className="w-20 shrink-0 text-xs font-medium text-slate-500">{item.label}</dt>
                      <dd className="text-sm text-slate-800">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </MDBCard>

              <MDBCard padding="md">
                <MDBCardHeader title="Monteurs" border />
                <div className="space-y-2">
                  {workOrder.engineers.map((e) => (
                    <div key={e.user.id} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700">
                        {e.user.name?.charAt(0) ?? "?"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {e.user.name ?? e.user.email}
                          {e.isPrimary && (
                            <span className="ml-2 text-xs text-mdb-600 font-normal">Primair</span>
                          )}
                        </p>
                        {e.user.jobTitle && (
                          <p className="text-xs text-slate-400">{e.user.jobTitle}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </MDBCard>

              {/* Signatures */}
              {(workOrder.clientSignature || workOrder.engineerSignature) && (
                <MDBCard padding="md">
                  <MDBCardHeader title="Handtekeningen" border />
                  <div className="grid grid-cols-2 gap-4">
                    {workOrder.clientSignature && (
                      <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">Klant</p>
                        <img
                          src={workOrder.clientSignature}
                          alt="Handtekening contactpersoon"
                          className="rounded-lg border border-slate-200 bg-white w-full"
                        />
                      </div>
                    )}
                    {workOrder.engineerSignature && (
                      <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">Monteur</p>
                        <img
                          src={workOrder.engineerSignature}
                          alt="Handtekening monteur"
                          className="rounded-lg border border-slate-200 bg-white w-full"
                        />
                      </div>
                    )}
                  </div>
                  {workOrder.signedAt && (
                    <p className="mt-2 text-xs text-slate-400">
                      Ondertekend op {formatDateTime(workOrder.signedAt)}
                    </p>
                  )}
                </MDBCard>
              )}
            </div>
          </div>
        )}

        {activeTab === "hours" && (
          <MDBCard padding="none">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Uren overzicht</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr>
                    {["Datum", "Van", "Tot", "Uren", "Reistijd", "KM", "Hotel", "Notities"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workOrder.hours.map((h) => (
                    <tr key={h.id} className="bg-white">
                      <td className="px-4 py-3 text-slate-700">{formatDate(h.date)}</td>
                      <td className="px-4 py-3 text-slate-500">—</td>
                      <td className="px-4 py-3 text-slate-500">—</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{formatNumber(Number(h.hoursWorked), 1)}</td>
                      <td className="px-4 py-3 text-slate-700">{formatNumber(Number(h.travelTime), 1)}</td>
                      <td className="px-4 py-3 text-slate-700">{formatNumber(Number(h.kilometers), 0)}</td>
                      <td className="px-4 py-3">{h.hotel ? "✓" : "—"}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{h.notes ?? "—"}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold">
                    <td colSpan={3} className="px-4 py-3 text-slate-700">Totaal</td>
                    <td className="px-4 py-3 text-slate-900">{formatNumber(totalHours, 1)}</td>
                    <td className="px-4 py-3 text-slate-700">{formatNumber(workOrder.hours.reduce((s, h) => s + Number(h.travelTime), 0), 1)}</td>
                    <td className="px-4 py-3 text-slate-700">{formatNumber(totalKm, 0)}</td>
                    <td colSpan={2} />
                  </tr>
                </tbody>
              </table>
            </div>
          </MDBCard>
        )}

        {activeTab === "hardware" && (
          <MDBCard padding="none">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Hardware overzicht</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr>
                    {["Naam", "Merk", "Model", "Serienummer", "Aantal", "Locatie", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workOrder.hardware.map((hw) => (
                    <tr key={hw.id} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-900">{hw.name}</td>
                      <td className="px-4 py-3 text-slate-600">{hw.brand ?? "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{hw.model ?? "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{hw.serialNumber ?? "—"}</td>
                      <td className="px-4 py-3 text-center">{hw.quantity}</td>
                      <td className="px-4 py-3 text-slate-600">{hw.location ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {hw.isInstalled && <MDBBadge variant="success">Geïnstalleerd</MDBBadge>}
                          {hw.isReplaced && <MDBBadge variant="warning">Vervangen</MDBBadge>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </MDBCard>
        )}

        {activeTab === "materials" && (
          <MDBCard padding="none">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Materialen overzicht</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr>
                    {["Materiaal", "Artikelcode", "Aantal", "Eenheid", "Notities"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workOrder.materials.map((m) => (
                    <tr key={m.id} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{m.articleCode ?? "—"}</td>
                      <td className="px-4 py-3">{formatNumber(Number(m.quantity), 2)}</td>
                      <td className="px-4 py-3 text-slate-600">{m.unit}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{m.notes ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </MDBCard>
        )}

        {activeTab === "photos" && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {workOrder.photos.length === 0 ? (
              <div className="col-span-full py-16 text-center text-sm text-slate-400">
                Geen foto's beschikbaar
              </div>
            ) : (
              workOrder.photos.map((photo) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-square">
                  <img
                    src={`/uploads/${photo.path}`}
                    alt={photo.caption ?? photo.filename}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
                      <p className="text-xs text-white">{photo.caption}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "notes" && (
          <div className="space-y-3">
            {workOrder.internalNotes.length === 0 ? (
              <MDBCard padding="md">
                <div className="py-8 text-center text-sm text-slate-400">Geen notities</div>
              </MDBCard>
            ) : (
              workOrder.internalNotes.map((note) => (
                <MDBCard key={note.id} padding="md">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-semibold text-slate-900">{note.title}</h4>
                    <span className="text-xs text-slate-400 shrink-0">{formatDate(note.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>
                  <p className="mt-2 text-xs text-slate-400">— {note.createdBy.name}</p>
                </MDBCard>
              ))
            )}
          </div>
        )}

        {activeTab === "history" && (
          <WorkOrderHistory entries={workOrder.auditLog} />
        )}
      </div>

      {/* Status confirm dialog */}
      {confirmStatus && (
        <MDBConfirm
          isOpen
          onClose={() => setConfirmStatus(null)}
          onConfirm={() => changeStatus(confirmStatus)}
          title={`Status wijzigen naar "${STATUS_LABELS[confirmStatus]}"`}
          description="Weet u zeker dat u de status wilt wijzigen? Dit kan gevolgen hebben voor de workflow."
          confirmLabel="Status wijzigen"
          variant="primary"
          isLoading={isChangingStatus}
        />
      )}

      <MDBConfirm
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={deleteWorkOrder}
        title="Werkbon verwijderen"
        description={`Weet je zeker dat je werkbon ${workOrder.orderNumber} wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`}
        confirmLabel="Verwijderen"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

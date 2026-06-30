"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Phone, Mail, Globe, MapPin, ClipboardList, Package } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";
import type { WorkOrderStatus, PackingSlipStatus } from "@/types";

interface CustomerDetailClientProps {
  customer: {
    id: string;
    code: string;
    displayName: string;
    name: string;
    address: string | null;
    city: string | null;
    postalCode: string | null;
    country: string;
    phone: string | null;
    email: string | null;
    website: string | null;
    vatNumber: string | null;
    kvkNumber: string | null;
    contactName: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    notes: string | null;
    isActive: boolean;
    profile: { profileType: string; requiresSignature: boolean } | null;
    workOrders: { id: string; orderNumber: string; projectName: string; status: WorkOrderStatus; priority: string; scheduledDate: Date | null; createdAt: Date }[];
    packingSlips: { id: string; slipNumber: string; projectName: string; status: PackingSlipStatus; createdAt: Date }[];
    _count: { workOrders: number; packingSlips: number };
  };
}

export function CustomerDetailClient({ customer }: CustomerDetailClientProps) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <MDBButton variant="ghost" size="icon-sm" onClick={() => router.push("/customers")}>
          <ArrowLeft className="h-4 w-4" />
        </MDBButton>
        <PageHeader
          title={customer.displayName}
          description={`Klantcode: ${customer.code} · ${customer.profile?.profileType ?? "Geen profiel"}`}
          badge={{ label: customer.isActive ? "Actief" : "Inactief", variant: customer.isActive ? "success" : "default" }}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Werkbonnen", value: customer._count.workOrders, icon: <ClipboardList className="h-5 w-5" />, color: "text-mdb-600" },
          { label: "Pakbonnen", value: customer._count.packingSlips, icon: <Package className="h-5 w-5" />, color: "text-purple-600" },
          { label: "Klantcode", value: customer.code, icon: <Building2 className="h-5 w-5" />, color: "text-navy-600" },
          { label: "Land", value: customer.country, icon: <MapPin className="h-5 w-5" />, color: "text-slate-600" },
        ].map((item) => (
          <MDBCard key={item.label} padding="md">
            <div className="flex items-center gap-3">
              <div className={cn("shrink-0", item.color)}>{item.icon}</div>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-lg font-bold text-slate-900">{item.value}</p>
              </div>
            </div>
          </MDBCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Customer info */}
        <div className="space-y-4">
          <MDBCard padding="md">
            <MDBCardHeader title="Bedrijfsgegevens" border />
            <dl className="space-y-3">
              {customer.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <dd className="text-sm text-slate-700">{customer.address}</dd>
                    {customer.city && <dd className="text-sm text-slate-700">{customer.postalCode} {customer.city}</dd>}
                  </div>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  <a href={`tel:${customer.phone}`} className="text-sm text-mdb-600 hover:underline">{customer.phone}</a>
                </div>
              )}
              {customer.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <a href={`mailto:${customer.email}`} className="text-sm text-mdb-600 hover:underline">{customer.email}</a>
                </div>
              )}
              {customer.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                  <a href={customer.website} target="_blank" rel="noopener noreferrer" className="text-sm text-mdb-600 hover:underline">{customer.website}</a>
                </div>
              )}
            </dl>
          </MDBCard>

          {(customer.vatNumber || customer.kvkNumber) && (
            <MDBCard padding="md">
              <MDBCardHeader title="Financieel" border />
              <dl className="space-y-2">
                {customer.vatNumber && (
                  <div className="flex justify-between">
                    <dt className="text-xs text-slate-500">BTW-nummer</dt>
                    <dd className="text-sm font-mono text-slate-700">{customer.vatNumber}</dd>
                  </div>
                )}
                {customer.kvkNumber && (
                  <div className="flex justify-between">
                    <dt className="text-xs text-slate-500">KVK-nummer</dt>
                    <dd className="text-sm font-mono text-slate-700">{customer.kvkNumber}</dd>
                  </div>
                )}
              </dl>
            </MDBCard>
          )}

          {customer.contactName && (
            <MDBCard padding="md">
              <MDBCardHeader title="Contactpersoon" border />
              <dl className="space-y-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">{customer.contactName}</p>
                </div>
                {customer.contactPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <a href={`tel:${customer.contactPhone}`} className="text-sm text-mdb-600 hover:underline">{customer.contactPhone}</a>
                  </div>
                )}
                {customer.contactEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <a href={`mailto:${customer.contactEmail}`} className="text-sm text-mdb-600 hover:underline">{customer.contactEmail}</a>
                  </div>
                )}
              </dl>
            </MDBCard>
          )}
        </div>

        {/* Activity */}
        <div className="lg:col-span-2 space-y-4">
          <MDBCard padding="none">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Recente werkbonnen</h3>
              <MDBButton variant="ghost" size="sm" onClick={() => router.push(`/workorders?customer=${customer.id}`)}>
                Alle bekijken →
              </MDBButton>
            </div>
            <div className="divide-y divide-slate-100">
              {customer.workOrders.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">Geen werkbonnen</div>
              ) : customer.workOrders.map((wo) => (
                <button
                  key={wo.id}
                  onClick={() => router.push(`/workorders/${wo.id}`)}
                  className="flex w-full items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-700">{wo.orderNumber}</span>
                      <MDBBadge className={cn("text-xs", STATUS_COLORS[wo.status])}>
                        {STATUS_LABELS[wo.status]}
                      </MDBBadge>
                    </div>
                    <p className="text-sm text-slate-600 truncate mt-0.5">{wo.projectName}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{formatDate(wo.createdAt)}</span>
                </button>
              ))}
            </div>
          </MDBCard>

          <MDBCard padding="none">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Pakbonnen</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {customer.packingSlips.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">Geen pakbonnen</div>
              ) : customer.packingSlips.map((ps) => (
                <button
                  key={ps.id}
                  onClick={() => router.push(`/packing-slips/${ps.id}`)}
                  className="flex w-full items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-700">{ps.slipNumber}</span>
                      <MDBBadge className={cn("text-xs", STATUS_COLORS[ps.status])}>
                        {STATUS_LABELS[ps.status]}
                      </MDBBadge>
                    </div>
                    <p className="text-sm text-slate-600 truncate mt-0.5">{ps.projectName}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{formatDate(ps.createdAt)}</span>
                </button>
              ))}
            </div>
          </MDBCard>

          {customer.notes && (
            <MDBCard padding="md">
              <MDBCardHeader title="Notities" border />
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{customer.notes}</p>
            </MDBCard>
          )}
        </div>
      </div>
    </div>
  );
}

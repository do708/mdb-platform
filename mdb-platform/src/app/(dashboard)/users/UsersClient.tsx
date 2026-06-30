"use client";

import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Edit, Trash2, Key } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBBadge, MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBModal, MDBConfirm } from "@/components/ui/MDBModal";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, initials } from "@/lib/utils";
import { useRouter } from "next/navigation";

const userSchema = z.object({
  name: z.string().min(2, "Naam is verplicht"),
  email: z.string().email("Ongeldig e-mailadres"),
  password: z.string().min(8, "Min. 8 tekens").optional().or(z.literal("")),
  jobTitle: z.string().optional(),
  phone: z.string().optional(),
  roleIds: z.array(z.string()).min(1, "Selecteer minimaal één rol"),
  isActive: z.boolean().default(true),
});

type UserFormData = z.infer<typeof userSchema>;

interface UserRow {
  id: string;
  name: string | null;
  email: string;
  jobTitle: string | null;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  roles: { role: { id: string; name: string; displayName: string } }[];
}

interface RoleRow { id: string; name: string; displayName: string }

interface UsersClientProps {
  initialUsers: UserRow[];
  roles: RoleRow[];
  currentUserId: string;
}

export function UsersClient({ initialUsers, roles, currentUserId }: UsersClientProps) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { register, handleSubmit, reset, control, setValue, watch, formState: { errors } } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: { roleIds: [], isActive: true },
  });

  const roleIds = watch("roleIds");

  const openCreate = () => {
    setEditingUser(null);
    reset({ name: "", email: "", password: "", jobTitle: "", phone: "", roleIds: [], isActive: true });
    setShowModal(true);
  };

  const openEdit = (user: UserRow) => {
    setEditingUser(user);
    reset({
      name: user.name ?? "",
      email: user.email,
      password: "",
      jobTitle: user.jobTitle ?? "",
      phone: user.phone ?? "",
      roleIds: user.roles.map((r) => r.role.id),
      isActive: user.isActive,
    });
    setShowModal(true);
  };

  const onSubmit = async (data: UserFormData) => {
    setIsSubmitting(true);
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : "/api/users";
      const method = editingUser ? "PATCH" : "POST";
      const body = { ...data, password: data.password || undefined };
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success(editingUser ? "Gebruiker bijgewerkt" : "Gebruiker aangemaakt");
      setShowModal(false);
      router.refresh();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const confirmDelete = async () => {
    if (!deleteUser) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/users/${deleteUser.id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Gebruiker verwijderd");
      setUsers((u) => u.filter((x) => x.id !== deleteUser.id));
      setDeleteUser(null);
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsDeleting(false); }
  };

  const ROLE_COLORS: Record<string, string> = {
    ROLE_ADMIN: "bg-red-100 text-red-700",
    ROLE_OFFICE: "bg-blue-100 text-blue-700",
    ROLE_ENGINEER: "bg-green-100 text-green-700",
  };

  const columns: ColumnDef<UserRow, unknown>[] = [
    {
      id: "user",
      header: "Gebruiker",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${row.original.isActive ? "bg-mdb-100 text-mdb-700" : "bg-slate-100 text-slate-500"}`}>
            {initials(row.original.name)}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">{row.original.name ?? "—"}</p>
            <p className="text-xs text-slate-400">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "jobTitle",
      header: "Functie",
      cell: ({ row }) => <span className="text-sm text-slate-600">{row.original.jobTitle ?? "—"}</span>,
    },
    {
      id: "roles",
      header: "Rollen",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.roles.map((r) => (
            <MDBBadge key={r.role.id} className={ROLE_COLORS[r.role.name] ?? "bg-slate-100 text-slate-700"}>
              {r.role.displayName}
            </MDBBadge>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <MDBBadge variant={row.original.isActive ? "success" : "default"}>
          {row.original.isActive ? "Actief" : "Inactief"}
        </MDBBadge>
      ),
    },
    {
      accessorKey: "lastLoginAt",
      header: "Laatste login",
      cell: ({ row }) => <span className="text-sm text-slate-400">{formatDate(row.original.lastLoginAt) ?? "Nooit"}</span>,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <MDBButton variant="ghost" size="icon-xs" onClick={(e) => { e.stopPropagation(); openEdit(row.original); }}>
            <Edit className="h-3.5 w-3.5" />
          </MDBButton>
          {row.original.id !== currentUserId && (
            <MDBButton variant="danger-ghost" size="icon-xs" onClick={(e) => { e.stopPropagation(); setDeleteUser(row.original); }}>
              <Trash2 className="h-3.5 w-3.5" />
            </MDBButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Gebruikers"
        description={`${users.length} gebruikers`}
        actions={
          <MDBButton leftIcon={<Plus />} onClick={openCreate}>Gebruiker toevoegen</MDBButton>
        }
      />

      <MDBTable data={users} columns={columns} emptyMessage="Geen gebruikers gevonden" />

      {/* Create/Edit Modal */}
      <MDBModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? "Gebruiker bewerken" : "Gebruiker toevoegen"}
        size="md"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowModal(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(onSubmit)} isLoading={isSubmitting}>
              {editingUser ? "Opslaan" : "Aanmaken"}
            </MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-2 gap-4">
            <MDBInput
              label="Volledige naam"
              isRequired
              error={errors.name?.message}
              {...register("name")}
            />
            <MDBInput
              label="E-mailadres"
              type="email"
              isRequired
              error={errors.email?.message}
              {...register("email")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <MDBInput
              label={editingUser ? "Nieuw wachtwoord (leeg = ongewijzigd)" : "Wachtwoord"}
              type="password"
              isRequired={!editingUser}
              error={errors.password?.message}
              {...register("password")}
            />
            <MDBInput
              label="Functietitel"
              placeholder="Field Engineer"
              {...register("jobTitle")}
            />
          </div>
          <MDBInput label="Telefoonnummer" type="tel" {...register("phone")} />

          {/* Role selection */}
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block">
              Rollen <span className="text-danger-500">*</span>
            </label>
            <div className="space-y-2">
              {roles.map((role) => (
                <MDBCheckbox
                  key={role.id}
                  id={`role-${role.id}`}
                  label={role.displayName}
                  description={role.name}
                  checked={roleIds.includes(role.id)}
                  onChange={(e) => {
                    const current = roleIds ?? [];
                    setValue("roleIds", e.target.checked
                      ? [...current, role.id]
                      : current.filter((id) => id !== role.id)
                    );
                  }}
                />
              ))}
            </div>
            {errors.roleIds && <p className="mt-1 text-xs text-danger-600">{errors.roleIds.message}</p>}
          </div>

          <MDBCheckbox
            id="isActive"
            label="Gebruiker is actief"
            description="Inactieve gebruikers kunnen niet inloggen"
            {...register("isActive")}
          />
        </form>
      </MDBModal>

      <MDBConfirm
        isOpen={!!deleteUser}
        onClose={() => setDeleteUser(null)}
        onConfirm={confirmDelete}
        title="Gebruiker verwijderen"
        description={`Weet u zeker dat u ${deleteUser?.name ?? deleteUser?.email} wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`}
        confirmLabel="Verwijderen"
        isLoading={isDeleting}
      />
    </div>
  );
}

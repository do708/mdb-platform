"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckSquare, Clock, AlertTriangle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBTextarea, MDBBadge } from "@/components/ui/MDBComponents";
import { MDBModal } from "@/components/ui/MDBModal";
import { MDBCard } from "@/components/ui/MDBCard";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, cn, PRIORITY_COLORS, PRIORITY_LABELS } from "@/lib/utils";
import type { TaskStatus, Priority } from "@/types";

const taskSchema = z.object({
  title: z.string().min(1, "Titel is verplicht"),
  description: z.string().optional(),
  assignedToId: z.string().optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  dueDate: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: Date | null;
  assignedTo: { id: string; name: string | null } | null;
  createdBy: { id: string; name: string | null };
  workOrder: { id: string; orderNumber: string } | null;
}

interface TasksClientProps {
  initialTasks: TaskRow[];
  engineers: { id: string; name: string | null }[];
  currentUserId: string;
}

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: "TODO", label: "Te doen", color: "bg-slate-100 border-slate-200" },
  { id: "IN_PROGRESS", label: "In uitvoering", color: "bg-blue-50 border-blue-200" },
  { id: "REVIEW", label: "Review", color: "bg-purple-50 border-purple-200" },
  { id: "DONE", label: "Klaar", color: "bg-green-50 border-green-200" },
];

export function TasksClient({ initialTasks, engineers, currentUserId }: TasksClientProps) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: { priority: "NORMAL" },
  });

  const createTask = async (data: TaskFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Taak aangemaakt");
      setTasks((t) => [result.data, ...t]);
      setShowNew(false);
      reset();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const moveTask = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error("Status update mislukt"); return; }
      setTasks((t) => t.map((task) => task.id === taskId ? { ...task, status: newStatus } : task));
    } catch { toast.error("Verbindingsfout"); }
  };

  const tasksByStatus = (status: TaskStatus) => tasks.filter((t) => t.status === status);
  const isOverdue = (task: TaskRow) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";

  return (
    <div className="space-y-4">
      <PageHeader
        title="Taken"
        description={`${tasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED").length} openstaande taken`}
        actions={
          <MDBButton leftIcon={<Plus />} onClick={() => setShowNew(true)}>Taak toevoegen</MDBButton>
        }
      />

      {/* Kanban board */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const colTasks = tasksByStatus(col.id);
          return (
            <div key={col.id} className={cn("rounded-xl border p-3", col.color)}>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">{col.label}</span>
                <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/80 text-xs font-bold text-slate-600 px-1.5">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-2">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "rounded-lg bg-white border p-3 shadow-card cursor-pointer group",
                      "hover:shadow-card-md transition-shadow",
                      isOverdue(task) ? "border-danger-200" : "border-slate-200"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-sm font-medium text-slate-900 leading-snug">{task.title}</p>
                      <MDBBadge className={cn("shrink-0 text-xs", PRIORITY_COLORS[task.priority])}>
                        {PRIORITY_LABELS[task.priority]}
                      </MDBBadge>
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500 mb-2 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        {task.assignedTo && (
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-mdb-100 text-xs font-bold text-mdb-700">
                            {task.assignedTo.name?.charAt(0) ?? "?"}
                          </div>
                        )}
                        {task.dueDate && (
                          <span className={cn(
                            "flex items-center gap-0.5 text-xs",
                            isOverdue(task) ? "text-danger-600" : "text-slate-400"
                          )}>
                            {isOverdue(task) && <AlertTriangle className="h-3 w-3" />}
                            <Clock className="h-3 w-3" />
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>

                      {/* Move buttons */}
                      <div className="hidden group-hover:flex items-center gap-1">
                        {col.id !== "TODO" && (
                          <button
                            onClick={() => {
                              const prev = COLUMNS[COLUMNS.findIndex((c) => c.id === col.id) - 1];
                              if (prev) moveTask(task.id, prev.id);
                            }}
                            className="rounded px-1 py-0.5 text-xs text-slate-400 hover:bg-slate-100"
                          >
                            ←
                          </button>
                        )}
                        {col.id !== "DONE" && (
                          <button
                            onClick={() => {
                              const next = COLUMNS[COLUMNS.findIndex((c) => c.id === col.id) + 1];
                              if (next) moveTask(task.id, next.id);
                            }}
                            className="rounded px-1 py-0.5 text-xs text-slate-400 hover:bg-slate-100"
                          >
                            →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <MDBModal
        isOpen={showNew}
        onClose={() => { setShowNew(false); reset(); }}
        title="Taak toevoegen"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(createTask)} isLoading={isSubmitting}>Aanmaken</MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <MDBInput
            label="Titel"
            isRequired
            placeholder="Omschrijving van de taak"
            error={errors.title?.message}
            {...register("title")}
          />
          <MDBTextarea
            label="Beschrijving"
            placeholder="Aanvullende details..."
            rows={2}
            {...register("description")}
          />
          <div className="grid grid-cols-2 gap-3">
            <MDBSelect
              label="Prioriteit"
              {...register("priority")}
            >
              <option value="LOW">Laag</option>
              <option value="NORMAL">Normaal</option>
              <option value="HIGH">Hoog</option>
              <option value="URGENT">Urgent</option>
            </MDBSelect>
            <MDBInput
              label="Deadline"
              type="date"
              {...register("dueDate")}
            />
          </div>
          <MDBSelect
            label="Toegewezen aan"
            placeholder="Selecteer persoon..."
            {...register("assignedToId")}
          >
            {engineers.map((e) => (
              <option key={e.id} value={e.id}>{e.name ?? e.id}</option>
            ))}
          </MDBSelect>
        </form>
      </MDBModal>
    </div>
  );
}

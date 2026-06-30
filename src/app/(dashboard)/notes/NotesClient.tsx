"use client";

import { useState } from "react";
import { Plus, Pin, Trash2, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBTextarea, MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBModal, MDBConfirm } from "@/components/ui/MDBModal";
import { MDBCard } from "@/components/ui/MDBCard";
import { PageHeader } from "@/components/layout/TopBar";
import { formatRelative, cn } from "@/lib/utils";

const noteSchema = z.object({
  title: z.string().min(1, "Titel is verplicht"),
  content: z.string().min(1, "Inhoud is verplicht"),
  isPinned: z.boolean().default(false),
  isPrivate: z.boolean().default(false),
});

type NoteFormData = z.infer<typeof noteSchema>;

interface NoteRow {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  isPrivate: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: { id: string; name: string | null };
}

interface NotesClientProps {
  initialNotes: NoteRow[];
  currentUserId: string;
}

export function NotesClient({ initialNotes, currentUserId }: NotesClientProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [deleteNote, setDeleteNote] = useState<NoteRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
    defaultValues: { isPinned: false, isPrivate: false },
  });

  const filtered = notes.filter((n) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
  });

  const pinned = filtered.filter((n) => n.isPinned);
  const regular = filtered.filter((n) => !n.isPinned);

  const createNote = async (data: NoteFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      setNotes((n) => [result.data, ...n].sort((a, b) => Number(b.isPinned) - Number(a.isPinned)));
      toast.success("Notitie aangemaakt");
      setShowNew(false);
      reset();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const togglePin = async (note: NoteRow) => {
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: !note.isPinned }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) return;
      setNotes((n) => n.map((x) => x.id === note.id ? { ...x, isPinned: !x.isPinned } : x)
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)));
    } catch {}
  };

  const confirmDelete = async () => {
    if (!deleteNote) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/notes/${deleteNote.id}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((n) => n.filter((x) => x.id !== deleteNote.id));
        toast.success("Notitie verwijderd");
        setDeleteNote(null);
      }
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsDeleting(false); }
  };

  const NoteCard = ({ note }: { note: NoteRow }) => (
    <MDBCard
      padding="md"
      className={cn(
        "group relative",
        note.isPinned && "border-mdb-200 bg-mdb-50/30"
      )}
    >
      {note.isPinned && (
        <div className="absolute top-3 right-3">
          <Pin className="h-3.5 w-3.5 text-mdb-400 fill-mdb-400" />
        </div>
      )}
      <div className="flex items-start justify-between gap-2 pr-6">
        <h3 className="text-sm font-semibold text-slate-900">{note.title}</h3>
      </div>
      <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap line-clamp-4">{note.content}</p>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-xs text-slate-400">
          {note.createdBy.name} · {formatRelative(note.createdAt)}
        </div>
        <div className="hidden group-hover:flex items-center gap-1">
          <MDBButton variant="ghost" size="icon-xs" onClick={() => togglePin(note)} title={note.isPinned ? "Losmaken" : "Vastmaken"}>
            <Pin className={cn("h-3.5 w-3.5", note.isPinned && "fill-current")} />
          </MDBButton>
          {(note.createdBy.id === currentUserId) && (
            <MDBButton variant="danger-ghost" size="icon-xs" onClick={() => setDeleteNote(note)}>
              <Trash2 className="h-3.5 w-3.5" />
            </MDBButton>
          )}
        </div>
      </div>
    </MDBCard>
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Interne notities"
        description={`${notes.length} notities`}
        actions={
          <MDBButton leftIcon={<Plus />} onClick={() => setShowNew(true)}>Notitie toevoegen</MDBButton>
        }
      />

      <MDBInput
        placeholder="Zoeken in notities..."
        leftIcon={<Search />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        wrapperClassName="w-72"
      />

      {pinned.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vastgemaakt</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pinned.map((n) => <NoteCard key={n.id} note={n} />)}
          </div>
        </div>
      )}

      {regular.length > 0 && (
        <div>
          {pinned.length > 0 && <p className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Overige notities</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {regular.map((n) => <NoteCard key={n.id} note={n} />)}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="py-16 text-center text-sm text-slate-400">Geen notities gevonden</div>
      )}

      <MDBModal
        isOpen={showNew}
        onClose={() => { setShowNew(false); reset(); }}
        title="Notitie toevoegen"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(createNote)} isLoading={isSubmitting}>Opslaan</MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <MDBInput label="Titel" isRequired error={errors.title?.message} {...register("title")} />
          <MDBTextarea label="Inhoud" isRequired rows={5} error={errors.content?.message} {...register("content")} />
          <div className="flex gap-4">
            <MDBCheckbox id="isPinned" label="Vastmaken" description="Bovenaan weergeven" {...register("isPinned")} />
            <MDBCheckbox id="isPrivate" label="Privé" description="Alleen voor mij zichtbaar" {...register("isPrivate")} />
          </div>
        </form>
      </MDBModal>

      <MDBConfirm
        isOpen={!!deleteNote}
        onClose={() => setDeleteNote(null)}
        onConfirm={confirmDelete}
        title="Notitie verwijderen"
        description={`Weet u zeker dat u "${deleteNote?.title}" wilt verwijderen?`}
        confirmLabel="Verwijderen"
        isLoading={isDeleting}
      />
    </div>
  );
}

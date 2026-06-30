"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, X, FileText, Image, AlertCircle, CheckCircle2, Pencil } from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";
import { MDBButton } from "./MDBButton";
import { MDBInput } from "./MDBInput";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  path?: string;
  caption?: string;
  status: "pending" | "uploading" | "done" | "error";
  progress?: number;
  error?: string;
}

interface MDBUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  value?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  onUpload?: (file: File) => Promise<{ url: string; path: string }>;
  label?: string;
  hint?: string;
  className?: string;
  disabled?: boolean;
  compact?: boolean;
  showCaptions?: boolean;
}

export function MDBUpload({
  accept = "image/*,application/pdf,.doc,.docx,.xls,.xlsx",
  multiple = true,
  maxSizeMB = 25,
  value = [],
  onChange,
  onUpload,
  label = "Bestanden uploaden",
  hint,
  className,
  disabled = false,
  compact = false,
  showCaptions = false,
}: MDBUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);

  const processFiles = useCallback(
    async (rawFiles: File[]) => {
      const maxBytes = maxSizeMB * 1024 * 1024;

      const newFiles: UploadedFile[] = rawFiles.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        caption: "",
        status: file.size > maxBytes ? "error" : "pending",
        error: file.size > maxBytes ? `Bestand te groot (max ${maxSizeMB}MB)` : undefined,
      }));

      const updated = [...value, ...newFiles];
      onChange?.(updated);

      for (const uploadedFile of newFiles) {
        if (uploadedFile.status === "error") continue;
        const rawFile = rawFiles.find((f) => f.name === uploadedFile.name);
        if (!rawFile || !onUpload) continue;

        onChange?.(updated.map((f) => f.id === uploadedFile.id ? { ...f, status: "uploading" as const } : f));

        try {
          const result = await onUpload(rawFile);
          onChange?.(updated.map((f) => f.id === uploadedFile.id
            ? { ...f, status: "done" as const, url: result.url, path: result.path }
            : f
          ));
        } catch {
          onChange?.(updated.map((f) => f.id === uploadedFile.id
            ? { ...f, status: "error" as const, error: "Upload mislukt" }
            : f
          ));
        }
      }
    },
    [value, onChange, onUpload, maxSizeMB]
  );

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) processFiles(files);
  }, [disabled, processFiles]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) processFiles(files);
    e.target.value = "";
  };

  const removeFile = (id: string) => onChange?.(value.filter((f) => f.id !== id));

  const updateCaption = (id: string, caption: string) => {
    onChange?.(value.map((f) => f.id === id ? { ...f, caption } : f));
  };

  const isImage = (type: string) => type.startsWith("image/");

  return (
    <div className={cn("space-y-3", className)}>
      {/* Drop zone */}
      <div
        className={cn(
          "upload-zone cursor-pointer transition-all",
          isDragging && "border-mdb-400 bg-mdb-50",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          compact ? "p-4" : "p-8"
        )}
        onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />
        <div className="flex flex-col items-center gap-2">
          <div className={cn("flex items-center justify-center rounded-full bg-slate-100", compact ? "h-8 w-8" : "h-12 w-12")}>
            <Upload className={cn(compact ? "h-4 w-4" : "h-5 w-5", "text-slate-400")} />
          </div>
          <div className="text-center">
            <p className={cn("font-medium text-slate-700", compact ? "text-sm" : "text-base")}>{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{hint ?? `Slepen of klikken · Max ${maxSizeMB}MB`}</p>
          </div>
        </div>
      </div>

      {/* File list */}
      {value.length > 0 && (
        <div className="space-y-2">
          {value.map((file) => (
            <div key={file.id} className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center gap-3 px-3 py-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  {isImage(file.type) ? (
                    <Image className="h-4 w-4 text-slate-500" />
                  ) : (
                    <FileText className="h-4 w-4 text-slate-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-400">{formatFileSize(file.size)}</span>
                    {file.status === "uploading" && <span className="text-xs text-mdb-600">Uploaden...</span>}
                    {file.status === "error" && (
                      <span className="flex items-center gap-1 text-xs text-danger-600">
                        <AlertCircle className="h-3 w-3" />{file.error}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {file.status === "done" && <CheckCircle2 className="h-4 w-4 text-success-500" />}
                  {showCaptions && isImage(file.type) && !disabled && (
                    <MDBButton
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      title="Beschrijving toevoegen"
                      onClick={() => setEditingCaption(editingCaption === file.id ? null : file.id)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </MDBButton>
                  )}
                  {!disabled && (
                    <MDBButton
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </MDBButton>
                  )}
                </div>
              </div>

              {/* Caption input */}
              {showCaptions && editingCaption === file.id && (
                <div className="border-t border-slate-100 px-3 pb-2.5 pt-2">
                  <MDBInput
                    placeholder="Beschrijving van de foto..."
                    value={file.caption ?? ""}
                    onChange={(e) => updateCaption(file.id, e.target.value)}
                    className="h-8 text-xs"
                    autoFocus
                    onKeyDown={(e) => { if (e.key === "Enter") setEditingCaption(null); }}
                  />
                  <p className="mt-1 text-xs text-slate-400">Druk op Enter om op te slaan</p>
                </div>
              )}

              {/* Show caption if set and not editing */}
              {showCaptions && file.caption && editingCaption !== file.id && (
                <div className="border-t border-slate-100 px-3 py-1.5">
                  <p className="text-xs text-slate-500 italic">"{file.caption}"</p>
                </div>
              )}

              {file.status === "uploading" && (
                <div className="h-0.5 bg-slate-100">
                  <div className="h-full bg-mdb-500 transition-all duration-300" style={{ width: `${file.progress ?? 50}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

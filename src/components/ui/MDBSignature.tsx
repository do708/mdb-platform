"use client";

import { useRef, useState, useEffect } from "react";
import SignatureCanvas from "react-signature-canvas";
import { RotateCcw, Check, Pen } from "lucide-react";
import { cn } from "@/lib/utils";
import { MDBButton } from "./MDBButton";

interface MDBSignatureProps {
  value?: string; // base64 data URL
  onChange?: (value: string | null) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  width?: number;
  height?: number;
  className?: string;
  error?: string;
}

export function MDBSignature({
  value,
  onChange,
  label = "Handtekening",
  required,
  disabled = false,
  height = 160,
  className,
  error,
}: MDBSignatureProps) {
  const sigRef = useRef<SignatureCanvas>(null);
  const [isSigned, setIsSigned] = useState(false);
  const [isLocked, setIsLocked] = useState(!!value);

  useEffect(() => {
    if (value && sigRef.current) {
      sigRef.current.fromDataURL(value);
      setIsSigned(true);
      setIsLocked(true);
    }
  }, []);

  const handleClear = () => {
    sigRef.current?.clear();
    setIsSigned(false);
    setIsLocked(false);
    onChange?.(null);
  };

  const handleConfirm = () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return;
    const dataUrl = sigRef.current.toDataURL("image/png");
    onChange?.(dataUrl);
    setIsLocked(true);
  };

  const handleEnd = () => {
    setIsSigned(!sigRef.current?.isEmpty());
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-1 text-danger-500">*</span>}
        </label>
      )}

      <div
        className={cn(
          "relative rounded-xl border-2 overflow-hidden bg-white",
          error ? "border-danger-300" : "border-slate-200",
          !disabled && !isLocked && "border-dashed hover:border-mdb-300",
          isLocked && "border-success-200 bg-success-50/30"
        )}
        style={{ height }}
      >
        {/* Watermark line */}
        {!isLocked && (
          <div className="pointer-events-none absolute inset-x-6 bottom-6 border-b-2 border-dashed border-slate-200" />
        )}

        <SignatureCanvas
          ref={sigRef}
          penColor="#1e293b"
          canvasProps={{
            width: "100%",
            height,
            className: cn("w-full", (disabled || isLocked) && "pointer-events-none"),
          }}
          onEnd={handleEnd}
        />

        {/* Locked overlay */}
        {isLocked && (
          <div className="absolute top-2 right-2">
            <div className="flex items-center gap-1 rounded-full bg-success-100 px-2 py-0.5">
              <Check className="h-3 w-3 text-success-600" />
              <span className="text-xs font-medium text-success-700">Ondertekend</span>
            </div>
          </div>
        )}

        {/* Empty prompt */}
        {!isSigned && !isLocked && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <Pen className="h-6 w-6" />
              <span className="text-xs">Teken hier</span>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {!disabled && (
        <div className="flex items-center gap-2">
          {!isLocked && isSigned && (
            <MDBButton
              variant="primary"
              size="sm"
              leftIcon={<Check />}
              onClick={handleConfirm}
            >
              Bevestigen
            </MDBButton>
          )}
          {(isSigned || isLocked) && (
            <MDBButton
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw />}
              onClick={handleClear}
            >
              Opnieuw
            </MDBButton>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-danger-600">{error}</p>
      )}
    </div>
  );
}

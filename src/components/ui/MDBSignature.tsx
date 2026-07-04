"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { RotateCcw, Check, Pen } from "lucide-react";
import { cn } from "@/lib/utils";
import { MDBButton } from "./MDBButton";

interface MDBSignatureProps {
  value?: string;
  onChange?: (value: string | null) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const getCtx = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return ctx;
  };

  const getPos = (e: MouseEvent | Touch, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (("clientX" in e ? e.clientX : e.clientX) - rect.left) * scaleX,
      y: (("clientY" in e ? e.clientY : e.clientY) - rect.top) * scaleY,
    };
  };

  // Load existing signature
  useEffect(() => {
    if (value && canvasRef.current) {
      const img = new Image();
      img.onload = () => {
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx && canvasRef.current) {
          ctx.drawImage(img, 0, 0);
          setIsSigned(true);
          setIsLocked(true);
        }
      };
      img.src = value;
    }
  }, []);

  const startDraw = useCallback((x: number, y: number) => {
    if (disabled || isLocked) return;
    setIsDrawing(true);
    lastPos.current = { x, y };
  }, [disabled, isLocked]);

  const draw = useCallback((x: number, y: number) => {
    if (!isDrawing || !lastPos.current) return;
    const ctx = getCtx();
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPos.current = { x, y };
    setIsSigned(true);
  }, [isDrawing]);

  const endDraw = useCallback(() => {
    setIsDrawing(false);
    lastPos.current = null;
  }, []);

  // Mouse events
  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getPos(e.nativeEvent, e.currentTarget);
    startDraw(pos.x, pos.y);
  };
  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pos = getPos(e.nativeEvent, e.currentTarget);
    draw(pos.x, pos.y);
  };

  // Touch events
  const onTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const pos = getPos(touch, e.currentTarget);
    startDraw(pos.x, pos.y);
  };
  const onTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const touch = e.touches[0];
    const pos = getPos(touch, e.currentTarget);
    draw(pos.x, pos.y);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setIsSigned(false);
    setIsLocked(false);
    onChange?.(null);
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !isSigned) return;
    const dataUrl = canvas.toDataURL("image/png");
    onChange?.(dataUrl);
    setIsLocked(true);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-sm font-medium text-slate-700">
          {label}{required && <span className="ml-1 text-danger-500">*</span>}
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
        {!isLocked && (
          <div className="pointer-events-none absolute inset-x-6 bottom-6 border-b-2 border-dashed border-slate-200" />
        )}

        <canvas
          ref={canvasRef}
          width={800}
          height={height}
          className="w-full h-full touch-none"
          style={{ cursor: disabled || isLocked ? "default" : "crosshair" }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={endDraw}
        />

        {isLocked && (
          <div className="absolute top-2 right-2">
            <div className="flex items-center gap-1 rounded-full bg-success-100 px-2 py-0.5">
              <Check className="h-3 w-3 text-success-600" />
              <span className="text-xs font-medium text-success-700">Ondertekend</span>
            </div>
          </div>
        )}

        {!isSigned && !isLocked && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <Pen className="h-6 w-6" />
              <span className="text-xs">Teken hier met vinger of muis</span>
            </div>
          </div>
        )}
      </div>

      {!disabled && (
        <div className="flex items-center gap-2">
          {!isLocked && isSigned && (
            <MDBButton variant="primary" size="sm" leftIcon={<Check />} type="button" onClick={handleConfirm}>
              Bevestigen
            </MDBButton>
          )}
          {(isSigned || isLocked) && (
            <MDBButton variant="ghost" size="sm" leftIcon={<RotateCcw />} type="button" onClick={handleClear}>
              Opnieuw
            </MDBButton>
          )}
        </div>
      )}

      {error && <p className="text-xs text-danger-600">{error}</p>}
    </div>
  );
}

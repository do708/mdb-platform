"use client";

import { AlertTriangle, RefreshCcw, Home } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger-50 border border-danger-100">
        <AlertTriangle className="h-8 w-8 text-danger-500" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-bold text-slate-900">Fout bij laden</h2>
        <p className="mt-2 text-sm text-slate-500 max-w-sm">
          Deze pagina kon niet worden geladen. Probeer het opnieuw.
        </p>
        {error.digest && (
          <p className="mt-1 text-xs font-mono text-slate-400">#{error.digest}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <RefreshCcw className="h-4 w-4" />
          Opnieuw proberen
        </button>
        <a
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-mdb-600 px-4 py-2 text-sm font-medium text-white hover:bg-mdb-700 transition-colors"
        >
          <Home className="h-4 w-4" />
          Naar dashboard
        </a>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="nl">
      <body className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center space-y-6 px-6">
          <div className="flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-danger-50 border border-danger-100">
              <AlertTriangle className="h-10 w-10 text-danger-500" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Er is iets misgegaan</h1>
            <p className="mt-3 text-slate-500 max-w-sm mx-auto">
              Er is een onverwachte fout opgetreden. Probeer het opnieuw of neem contact op met de beheerder.
            </p>
            {error.digest && (
              <p className="mt-2 text-xs font-mono text-slate-400">
                Foutcode: {error.digest}
              </p>
            )}
          </div>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-mdb-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-mdb-700 transition-colors"
          >
            <RefreshCcw className="h-4 w-4" />
            Opnieuw proberen
          </button>
        </div>
      </body>
    </html>
  );
}

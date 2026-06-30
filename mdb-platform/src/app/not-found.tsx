import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center space-y-6 px-6">
        <div className="flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100">
            <FileQuestion className="h-10 w-10 text-slate-400" />
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-mdb-600 uppercase tracking-wider mb-2">404</p>
          <h1 className="text-3xl font-bold text-slate-900">Pagina niet gevonden</h1>
          <p className="mt-3 text-slate-500 max-w-sm mx-auto">
            De pagina die u zoekt bestaat niet of is verplaatst.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-mdb-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-mdb-700 transition-colors"
        >
          Terug naar dashboard
        </Link>
      </div>
    </div>
  );
}

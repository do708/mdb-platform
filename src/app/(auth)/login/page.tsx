import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Inloggen" };

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen">
      {/* Links — branding */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] flex-col justify-between bg-navy-950 p-12">
        {/* Logo groot */}
        <div className="flex items-center">
          <div className="bg-white rounded-2xl px-6 py-4 shadow-lg">
            <img
              src="/mdb-logo.png"
              alt="MDB Networks"
              className="h-16 w-auto object-contain"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-700 bg-navy-900 px-3 py-1">
              <div className="h-1.5 w-1.5 rounded-full bg-success-500" />
              <span className="text-xs font-medium text-navy-300">Productie v1.0</span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Alles op één plek.<br />
              Altijd up-to-date.
            </h1>
            <p className="text-navy-400 text-base leading-relaxed">
              Werkbonnen, pakbonnen, inspecties en meer — professioneel beheerd in één platform.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Werkbonnen", value: "Volledig digitaal" },
              { label: "PDF Export", value: "Automatisch" },
              { label: "Klantprofielen", value: "15 profielen" },
              { label: "Rollen", value: "3 gebruikerstypen" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-navy-800 bg-navy-900 p-4">
                <div className="text-xs font-medium text-navy-400">{item.label}</div>
                <div className="mt-1 text-sm font-semibold text-white">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-navy-600">
          © {new Date().getFullYear()} MDB Networks B.V. — Alle rechten voorbehouden
        </p>
      </div>

      {/* Rechts — formulier met lichtblauwe achtergrond */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 bg-blue-50">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center justify-center lg:hidden">
            <div className="bg-white rounded-2xl px-5 py-3 shadow">
              <img src="/mdb-logo.png" alt="MDB Networks" className="h-12 w-auto object-contain" />
            </div>
          </div>

          {/* Login card */}
          <div className="rounded-2xl bg-white shadow-card-lg border border-blue-100 p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Inloggen</h2>
              <p className="mt-2 text-sm text-slate-500">
                Voer uw gegevens in om verder te gaan
              </p>
            </div>
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}

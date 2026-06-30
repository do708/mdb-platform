"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBButton } from "@/components/ui/MDBButton";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";

const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Onjuist e-mailadres of wachtwoord",
  Default: "Er is een fout opgetreden. Probeer het opnieuw.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const errorParam = searchParams.get("error");

  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(
    errorParam ? (ERROR_MESSAGES[errorParam] ?? ERROR_MESSAGES.Default) : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setServerError(ERROR_MESSAGES[result.error] ?? ERROR_MESSAGES.Default);
        return;
      }

      if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setServerError(ERROR_MESSAGES.Default);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="flex items-center gap-2.5 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {serverError}
        </div>
      )}

      <MDBInput
        id="email"
        label="E-mailadres"
        type="email"
        placeholder="naam@mdb-networks.nl"
        isRequired
        autoComplete="email"
        autoFocus
        error={errors.email?.message}
        {...register("email")}
      />

      <MDBInput
        id="password"
        label="Wachtwoord"
        type="password"
        placeholder="••••••••"
        isRequired
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <MDBButton
        type="submit"
        fullWidth
        size="lg"
        isLoading={isLoading}
        loadingText="Inloggen..."
        className="mt-2"
      >
        Inloggen
      </MDBButton>

      <p className="text-center text-xs text-slate-400">
        Problemen met inloggen? Neem contact op met de beheerder.
      </p>
    </form>
  );
}

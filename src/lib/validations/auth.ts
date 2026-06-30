import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "E-mailadres is verplicht")
    .email("Ongeldig e-mailadres"),
  password: z
    .string()
    .min(1, "Wachtwoord is verplicht")
    .min(6, "Wachtwoord moet minimaal 6 tekens bevatten"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Huidig wachtwoord is verplicht"),
    newPassword: z
      .string()
      .min(8, "Nieuw wachtwoord moet minimaal 8 tekens bevatten")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Wachtwoord moet minimaal één hoofdletter, één kleine letter en één cijfer bevatten"
      ),
    confirmPassword: z.string().min(1, "Bevestig wachtwoord is verplicht"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Wachtwoorden komen niet overeen",
    path: ["confirmPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

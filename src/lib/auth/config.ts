import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validations/auth";
import type { UserRole } from "@/types/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,

  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    Credentials({
      name: "credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        try {
          const parsed = loginSchema.safeParse(credentials);

          if (!parsed.success) {
            console.error("❌ Login validatie mislukt");
            return null;
          }

          const { email, password } = parsed.data;

          console.log("======================================");
          console.log("🔐 LOGIN POGING");
          console.log("Email:", email);

          const user = await prisma.user.findUnique({
            where: {
              email: email.toLowerCase(),
            },

            include: {
              roles: {
                include: {
                  role: true,
                },
              },
            },
          });

          if (!user) {
            console.error("❌ Gebruiker niet gevonden");
            return null;
          }

          console.log("✅ Gebruiker gevonden");
          console.log("Naam:", user.name);
          console.log("Email:", user.email);
          console.log("Actief:", user.isActive);
          console.log("Password aanwezig:", !!user.password);
          console.log(
            "Password hash:",
            user.password?.substring(0, 20) + "..."
          );

          if (!user.password) {
            console.error("❌ Geen wachtwoord opgeslagen");
            return null;
          }

          if (!user.isActive) {
            console.error("❌ Gebruiker is niet actief");
            return null;
          }

          const valid = await bcrypt.compare(password, user.password);

          console.log("Password geldig:", valid);

          if (!valid) {
            console.error("❌ Ongeldig wachtwoord");
            return null;
          }

          console.log("✅ Login succesvol");
          console.log("======================================");

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            roles: user.roles.map((r) => r.role.name),
          };
        } catch (error) {
          console.error("======================================");
          console.error("❌ AUTH ERROR");
          console.error(error);
          console.error("======================================");
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = (user as any).roles ?? [];
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.roles = (token.roles as UserRole[]) ?? [];
      }

      return session;
    },
  },
});
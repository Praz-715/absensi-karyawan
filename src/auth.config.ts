import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js configuration.
 *
 * This file contains NO Node-only dependencies (no Prisma, no bcrypt) so it can
 * run inside the edge middleware. The full credentials provider lives in
 * `auth.ts`, which is only loaded in the Node.js runtime.
 */
export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [], // real providers are added in auth.ts (Node runtime)
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role?: string }).role ?? "WORKER";
        token.fullName = (user as { fullName?: string }).fullName ?? "";
        token.username = (user as { username?: string }).username ?? "";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "WORKER";
        session.user.fullName = token.fullName as string;
        session.user.username = token.username as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

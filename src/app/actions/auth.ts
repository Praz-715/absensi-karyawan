"use server";

import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema } from "@/lib/validations";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  values: { username: string; password: string }
): Promise<LoginState> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Input tidak valid" };
  }

  // Rate limit: 5 attempts / minute per IP+username
  const ip = getClientIp(await headers());
  const key = `login:${ip}:${parsed.data.username}`;
  const limited = rateLimit(key, 5, 60_000);
  if (!limited.success) {
    return {
      error: "Terlalu banyak percobaan. Coba lagi dalam beberapa saat.",
    };
  }

  try {
    await signIn("credentials", {
      username: parsed.data.username,
      password: parsed.data.password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Username atau password salah" };
    }
    // Re-throw redirect errors so Next.js can perform the redirect
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

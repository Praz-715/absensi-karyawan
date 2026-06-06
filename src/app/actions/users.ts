"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import {
  createUserSchema,
  updateUserSchema,
  resetPasswordSchema,
} from "@/lib/validations";

export type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function createUser(input: unknown): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = createUserSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
    }
    const { fullName, username, password, role } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: { fullName, username, passwordHash, role },
    });
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return { success: false, error: mapError(err) };
  }
}

export async function updateUser(input: unknown): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = updateUserSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
    }
    const { id, fullName, username, role } = parsed.data;

    await prisma.user.update({
      where: { id },
      data: { fullName, username, role },
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: mapError(err) };
  }
}

export async function deleteUser(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdmin();
    if (admin.id === id) {
      return { success: false, error: "Anda tidak dapat menghapus akun sendiri." };
    }
    await prisma.user.delete({ where: { id } });
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return { success: false, error: mapError(err) };
  }
}

export async function resetPassword(input: unknown): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = resetPasswordSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
    }
    const { id, password } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({ where: { id }, data: { passwordHash } });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: mapError(err) };
  }
}

function mapError(err: unknown): string {
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return "Anda tidak memiliki akses untuk tindakan ini.";
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return "Username sudah digunakan.";
    if (err.code === "P2025") return "Data tidak ditemukan.";
  }
  return "Terjadi kesalahan. Silakan coba lagi.";
}

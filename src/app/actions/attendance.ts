"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { attendanceSchema } from "@/lib/validations";
import { storeAttendancePhoto } from "@/lib/blob";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import type { ActionResult } from "@/app/actions/users";

export async function submitAttendance(input: unknown): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Sesi berakhir. Silakan masuk kembali." };
  }
  if (user.role !== "WORKER") {
    return { success: false, error: "Hanya karyawan yang dapat melakukan absensi." };
  }

  const parsed = attendanceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data absensi tidak valid",
    };
  }

  // Rate limit: max 10 submissions / 5 min per user (anti-spam)
  const ip = getClientIp(await headers());
  const limited = rateLimit(`attendance:${user.id}:${ip}`, 10, 5 * 60_000);
  if (!limited.success) {
    return { success: false, error: "Terlalu banyak percobaan. Coba lagi nanti." };
  }

  const { photoUrl, latitude, longitude, address, notes } = parsed.data;

  try {
    const storedUrl = await storeAttendancePhoto(photoUrl, user.id);

    await prisma.attendance.create({
      data: {
        userId: user.id,
        photoUrl: storedUrl,
        latitude,
        longitude,
        address: address ?? null,
        notes: notes?.trim() ? notes.trim() : null,
      },
    });

    revalidatePath("/worker");
    revalidatePath("/worker/history");
    revalidatePath("/admin");
    revalidatePath("/admin/attendance");
    return { success: true };
  } catch (err) {
    const message =
      err instanceof Error && err.message.startsWith("Format")
        ? err.message
        : "Gagal menyimpan absensi. Silakan coba lagi.";
    return { success: false, error: message };
  }
}

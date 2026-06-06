import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username wajib diisi")
    .max(50, "Username terlalu panjang"),
  password: z.string().min(1, "Password wajib diisi"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const createUserSchema = z.object({
  fullName: z
    .string()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(100, "Nama lengkap terlalu panjang"),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(50, "Username terlalu panjang")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username hanya boleh huruf, angka, titik, underscore, dan strip"
    ),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),
  role: z.enum(["ADMIN", "WORKER"]),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(100),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, "Format username tidak valid"),
  role: z.enum(["ADMIN", "WORKER"]),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const resetPasswordSchema = z.object({
  id: z.string().min(1),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const attendanceSchema = z.object({
  photoUrl: z.string().min(1, "Foto wajib diambil"),
  latitude: z
    .number({ message: "Lokasi wajib diaktifkan" })
    .min(-90)
    .max(90),
  longitude: z
    .number({ message: "Lokasi wajib diaktifkan" })
    .min(-180)
    .max(180),
  address: z.string().optional().nullable(),
  notes: z.string().max(500, "Keterangan maksimal 500 karakter").optional().nullable(),
});
export type AttendanceInput = z.infer<typeof attendanceSchema>;

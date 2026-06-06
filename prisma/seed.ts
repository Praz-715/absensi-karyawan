import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const WORKER_NAMES = [
  "Budi Santoso",
  "Siti Nurhaliza",
  "Ahmad Fauzi",
  "Dewi Lestari",
  "Rizky Pratama",
  "Putri Andini",
  "Eko Wijaya",
  "Maya Sari",
  "Fajar Nugroho",
  "Indah Permata",
];

function usernameFromName(name: string) {
  return name.toLowerCase().split(" ")[0];
}

async function main() {
  console.log("🌱 Seeding database...");

  // ── Admin ──────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      fullName: "Administrator",
      username: "admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log("✅ Admin created  →  username: admin  password: Admin123!");

  // ── 10 sample workers ──────────────────────────────────
  const workerPassword = await bcrypt.hash("Worker123!", 12);
  for (const name of WORKER_NAMES) {
    const username = usernameFromName(name);
    await prisma.user.upsert({
      where: { username },
      update: {},
      create: {
        fullName: name,
        username,
        passwordHash: workerPassword,
        role: Role.WORKER,
      },
    });
  }
  console.log(
    `✅ ${WORKER_NAMES.length} workers created  →  password: Worker123!`
  );

  // ── Sample attendance for the last 7 days ───────────────
  const workers = await prisma.user.findMany({ where: { role: Role.WORKER } });
  const today = new Date();
  let created = 0;

  for (let d = 0; d < 7; d++) {
    const day = new Date(today);
    day.setDate(today.getDate() - d);

    // ~70% of workers present each day (deterministic, no randomness)
    const presentCount = Math.ceil(workers.length * 0.7);
    for (let i = 0; i < presentCount; i++) {
      const worker = workers[(i + d) % workers.length];
      const attendanceTime = new Date(day);
      attendanceTime.setHours(8, (i * 7) % 60, 0, 0);

      const exists = await prisma.attendance.findFirst({
        where: {
          userId: worker.id,
          attendanceTime: {
            gte: new Date(day.getFullYear(), day.getMonth(), day.getDate()),
            lt: new Date(
              day.getFullYear(),
              day.getMonth(),
              day.getDate() + 1
            ),
          },
        },
      });
      if (exists) continue;

      await prisma.attendance.create({
        data: {
          userId: worker.id,
          photoUrl:
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop",
          latitude: -6.2 + i * 0.001,
          longitude: 106.816666 + i * 0.001,
          address: "Jl. Jenderal Sudirman No. 1, Jakarta Pusat, DKI Jakarta",
          notes: d === 0 ? "Hadir tepat waktu" : null,
          attendanceTime,
        },
      });
      created++;
    }
  }
  console.log(`✅ ${created} sample attendance records created`);
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

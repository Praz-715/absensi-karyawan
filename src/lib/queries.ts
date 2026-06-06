import { startOfDay, endOfDay, subDays, format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { prisma } from "@/lib/prisma";

export type TodayStats = {
  totalWorkers: number;
  presentToday: number;
  notYetPresent: number;
  attendancePct: number;
};

export async function getTodayStats(): Promise<TodayStats> {
  const now = new Date();
  const start = startOfDay(now);
  const end = endOfDay(now);

  const [totalWorkers, presentToday] = await Promise.all([
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.attendance
      .findMany({
        where: { attendanceTime: { gte: start, lte: end } },
        select: { userId: true },
        distinct: ["userId"],
      })
      .then((rows) => rows.length),
  ]);

  const notYetPresent = Math.max(0, totalWorkers - presentToday);
  const attendancePct =
    totalWorkers === 0 ? 0 : Math.round((presentToday / totalWorkers) * 100);

  return { totalWorkers, presentToday, notYetPresent, attendancePct };
}

/** Daily present-count for the last N days (default 7), oldest → newest. */
export async function getAttendanceTrend(days = 7) {
  const now = new Date();
  const start = startOfDay(subDays(now, days - 1));

  const records = await prisma.attendance.findMany({
    where: { attendanceTime: { gte: start } },
    select: { userId: true, attendanceTime: true },
  });

  const buckets: { date: string; label: string; present: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = subDays(now, i);
    const key = format(day, "yyyy-MM-dd");
    const set = new Set<string>();
    for (const r of records) {
      if (format(r.attendanceTime, "yyyy-MM-dd") === key) set.add(r.userId);
    }
    buckets.push({
      date: key,
      label: format(day, "EEE", { locale: localeID }),
      present: set.size,
    });
  }
  return buckets;
}

export async function getRecentAttendance(limit = 6) {
  return prisma.attendance.findMany({
    take: limit,
    orderBy: { attendanceTime: "desc" },
    include: { user: { select: { fullName: true, username: true } } },
  });
}

export async function getUsers({
  q = "",
  page = 1,
  pageSize = 10,
}: {
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  const where = q
    ? {
        OR: [
          { fullName: { contains: q, mode: "insensitive" as const } },
          { username: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        fullName: true,
        username: true,
        role: true,
        createdAt: true,
        _count: { select: { attendances: true } },
      },
    }),
  ]);

  return {
    users,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export type AttendanceFilter = {
  q?: string;
  from?: Date;
  to?: Date;
  sort?: "asc" | "desc";
  page?: number;
  pageSize?: number;
};

function buildAttendanceWhere(filter: AttendanceFilter) {
  const { q, from, to } = filter;
  return {
    ...(q
      ? {
          user: {
            is: {
              fullName: { contains: q, mode: "insensitive" as const },
            },
          },
        }
      : {}),
    ...(from || to
      ? {
          attendanceTime: {
            ...(from ? { gte: from } : {}),
            ...(to ? { lte: to } : {}),
          },
        }
      : {}),
  };
}

export async function getAttendanceRecords(filter: AttendanceFilter) {
  const { sort = "desc", page = 1, pageSize = 10 } = filter;
  const where = buildAttendanceWhere(filter);

  const [total, records] = await Promise.all([
    prisma.attendance.count({ where }),
    prisma.attendance.findMany({
      where,
      orderBy: { attendanceTime: sort },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { fullName: true, username: true } } },
    }),
  ]);

  return {
    records,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/** Full (unpaginated) result set for report exports. */
export async function getAttendanceForExport(filter: AttendanceFilter) {
  const where = buildAttendanceWhere(filter);
  return prisma.attendance.findMany({
    where,
    orderBy: { attendanceTime: filter.sort ?? "desc" },
    include: { user: { select: { fullName: true, username: true } } },
  });
}

export async function getWorkerToday(userId: string) {
  const now = new Date();
  return prisma.attendance.findFirst({
    where: {
      userId,
      attendanceTime: { gte: startOfDay(now), lte: endOfDay(now) },
    },
    orderBy: { attendanceTime: "desc" },
  });
}

export async function getWorkerStats(userId: string) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, thisMonth, last] = await Promise.all([
    prisma.attendance.count({ where: { userId } }),
    prisma.attendance.count({
      where: { userId, attendanceTime: { gte: monthStart } },
    }),
    prisma.attendance.findFirst({
      where: { userId },
      orderBy: { attendanceTime: "desc" },
    }),
  ]);

  return { total, thisMonth, last };
}

export async function getWorkerHistory({
  userId,
  month,
  page = 1,
  pageSize = 10,
}: {
  userId: string;
  month?: string; // "yyyy-MM"
  page?: number;
  pageSize?: number;
}) {
  let dateFilter = {};
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split("-").map(Number);
    const start = new Date(y, m - 1, 1);
    const end = endOfDay(new Date(y, m, 0));
    dateFilter = { attendanceTime: { gte: start, lte: end } };
  }
  const where = { userId, ...dateFilter };

  const [total, records] = await Promise.all([
    prisma.attendance.count({ where }),
    prisma.attendance.findMany({
      where,
      orderBy: { attendanceTime: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    records,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getUserStats() {
  const [admins, workers, total] = await Promise.all([
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.user.count(),
  ]);
  return { admins, workers, total };
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  MapPin,
  CheckCircle2,
  CircleDashed,
  CalendarDays,
  CalendarRange,
  ArrowRight,
  Fingerprint,
} from "lucide-react";
import { requireWorker } from "@/lib/session";
import {
  getWorkerToday,
  getWorkerStats,
  getWorkerHistory,
} from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Stagger, StaggerItem, FadeIn } from "@/components/motion";
import { EmptyState } from "@/components/empty-state";
import { EmptyIllustration, AttendanceIllustration } from "@/components/illustrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateLong, formatTime, formatDate } from "@/lib/format";
import { AttendanceDialog } from "./attendance-dialog";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function WorkerDashboardPage() {
  const user = await requireWorker();
  const [today, stats, history] = await Promise.all([
    getWorkerToday(user.id),
    getWorkerStats(user.id),
    getWorkerHistory({ userId: user.id, page: 1, pageSize: 5 }),
  ]);

  const firstName = user.fullName.split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader title={`Halo, ${firstName} 👋`} description={formatDateLong(new Date())} />

      {/* Hero: today's status + action */}
      <FadeIn>
        <Card className="relative overflow-hidden border-border/60 shadow-soft">
          <div className="pointer-events-none absolute inset-0 gradient-mesh opacity-60" />
          <CardContent className="relative grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="space-y-3">
              <Badge
                variant="secondary"
                className={
                  today
                    ? "gap-1.5 bg-success/12 text-success"
                    : "gap-1.5 bg-warning/15 text-warning"
                }
              >
                {today ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <CircleDashed className="h-3.5 w-3.5" />
                )}
                {today ? "Sudah Absen Hari Ini" : "Belum Absen Hari Ini"}
              </Badge>

              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {today ? "Kehadiran tercatat" : "Catat kehadiran Anda"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {today ? (
                    <>
                      Anda absen pada pukul{" "}
                      <span className="font-medium text-foreground">
                        {formatTime(today.attendanceTime)}
                      </span>
                      {today.address ? ` · ${today.address.split(",")[0]}` : ""}
                    </>
                  ) : (
                    "Ambil foto langsung dan aktifkan lokasi untuk melakukan absensi."
                  )}
                </p>
              </div>

              <AttendanceDialog
                trigger={
                  <Button size="lg" className="shadow-glow">
                    <Fingerprint className="h-4.5 w-4.5" />
                    {today ? "Absen Lagi" : "Absen Sekarang"}
                  </Button>
                }
              />
            </div>

            <div className="hidden w-40 justify-self-end text-primary sm:block">
              <AttendanceIllustration />
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Stats */}
      <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StaggerItem>
          <StatCard
            label="Status Hari Ini"
            value={today ? "Hadir" : "Belum"}
            icon={CalendarCheck}
            tone={today ? "success" : "warning"}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard label="Absensi Bulan Ini" value={stats.thisMonth} icon={CalendarDays} />
        </StaggerItem>
        <StaggerItem>
          <StatCard label="Total Absensi" value={stats.total} icon={CalendarRange} tone="muted" />
        </StaggerItem>
      </Stagger>

      {/* Recent history */}
      <FadeIn delay={0.05}>
        <Card className="shadow-soft">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Riwayat Terakhir</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/worker/history">
                Lihat semua <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {history.records.length === 0 ? (
              <EmptyState
                illustration={<EmptyIllustration />}
                title="Belum ada riwayat"
                description="Riwayat absensi Anda akan tampil di sini setelah melakukan absensi pertama."
              />
            ) : (
              <ul className="space-y-2.5">
                {history.records.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CalendarCheck className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{formatDate(r.attendanceTime)}</p>
                      <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {r.address ?? "Lokasi tidak tersedia"}
                      </p>
                    </div>
                    <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(r.attendanceTime)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}

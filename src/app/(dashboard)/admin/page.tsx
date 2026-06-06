import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  Percent,
  TrendingUp,
  ArrowRight,
  Clock,
  MapPin,
} from "lucide-react";
import {
  getTodayStats,
  getAttendanceTrend,
  getRecentAttendance,
  getUserStats,
} from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { AttendanceTrendChart } from "@/components/dashboard/attendance-trend-chart";
import { Stagger, StaggerItem, FadeIn } from "@/components/motion";
import { EmptyState } from "@/components/empty-state";
import { EmptyIllustration } from "@/components/illustrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateLong, formatTime, getInitials } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard Admin" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, trend, recent, userStats] = await Promise.all([
    getTodayStats(),
    getAttendanceTrend(7),
    getRecentAttendance(6),
    getUserStats(),
  ]);

  const peak = Math.max(...trend.map((t) => t.present), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={formatDateLong(new Date())}
        icon={TrendingUp}
      />

      {/* KPI cards */}
      <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard
            label="Total Karyawan"
            value={stats.totalWorkers}
            icon={Users}
            tone="primary"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Hadir Hari Ini"
            value={stats.presentToday}
            icon={UserCheck}
            tone="success"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Belum Hadir"
            value={stats.notYetPresent}
            icon={UserX}
            tone="warning"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Persentase Kehadiran"
            value={stats.attendancePct}
            suffix="%"
            icon={Percent}
            tone="primary"
          />
        </StaggerItem>
      </Stagger>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trend chart */}
        <FadeIn className="lg:col-span-2" delay={0.05}>
          <Card className="shadow-soft">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Tren Kehadiran</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  7 hari terakhir · puncak {peak} karyawan
                </p>
              </div>
              <Badge variant="secondary" className="gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> Mingguan
              </Badge>
            </CardHeader>
            <CardContent>
              <AttendanceTrendChart data={trend} />
            </CardContent>
          </Card>
        </FadeIn>

        {/* User statistics */}
        <FadeIn delay={0.1}>
          <Card className="h-full shadow-soft">
            <CardHeader>
              <CardTitle>Statistik Pengguna</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <StatRow
                label="Total Pengguna"
                value={userStats.total}
                tone="bg-primary"
                pct={100}
              />
              <StatRow
                label="Karyawan"
                value={userStats.workers}
                tone="bg-chart-2"
                pct={userStats.total ? (userStats.workers / userStats.total) * 100 : 0}
              />
              <StatRow
                label="Administrator"
                value={userStats.admins}
                tone="bg-chart-3"
                pct={userStats.total ? (userStats.admins / userStats.total) * 100 : 0}
              />
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/users">
                  Kelola Karyawan <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      {/* Recent attendance */}
      <FadeIn delay={0.05}>
        <Card className="shadow-soft">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Absensi Terbaru</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/attendance">
                Lihat semua <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <EmptyState
                illustration={<EmptyIllustration />}
                title="Belum ada absensi"
                description="Data kehadiran karyawan akan tampil di sini."
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {recent.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {getInitials(r.user.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {r.user.fullName}
                      </p>
                      <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {r.address ?? "Lokasi tidak tersedia"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(r.attendanceTime)}
                    </div>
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

function StatRow({
  label,
  value,
  pct,
  tone,
}: {
  label: string;
  value: number;
  pct: number;
  tone: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
}

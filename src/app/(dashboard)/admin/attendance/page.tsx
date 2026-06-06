import type { Metadata } from "next";
import { startOfDay, endOfDay } from "date-fns";
import {
  ClipboardList,
  Users,
  UserCheck,
  UserX,
  Percent,
  StickyNote,
  MapPin,
} from "lucide-react";
import { getAttendanceRecords, getTodayStats } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { SearchInput } from "@/components/dashboard/search-input";
import { AttendanceFilters } from "@/components/dashboard/attendance-filters";
import { PaginationControl } from "@/components/dashboard/pagination-control";
import { PhotoThumb } from "@/components/dashboard/photo-thumb";
import { EmptyState } from "@/components/empty-state";
import { EmptyIllustration } from "@/components/illustrations";
import { Stagger, StaggerItem } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime, getInitials } from "@/lib/format";

export const metadata: Metadata = { title: "Monitoring Absensi" };
export const dynamic = "force-dynamic";

export default async function AttendanceMonitoringPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    from?: string;
    to?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const from = sp.from ? startOfDay(new Date(sp.from)) : undefined;
  const to = sp.to ? endOfDay(new Date(sp.to)) : undefined;
  const sort = sp.sort === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [stats, { records, total, totalPages, pageSize }] = await Promise.all([
    getTodayStats(),
    getAttendanceRecords({ q, from, to, sort, page }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Monitoring Absensi"
        description="Pantau kehadiran karyawan secara real-time."
        icon={ClipboardList}
      />

      <Stagger className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StaggerItem>
          <StatCard label="Total Karyawan" value={stats.totalWorkers} icon={Users} />
        </StaggerItem>
        <StaggerItem>
          <StatCard label="Hadir Hari Ini" value={stats.presentToday} icon={UserCheck} tone="success" />
        </StaggerItem>
        <StaggerItem>
          <StatCard label="Belum Hadir" value={stats.notYetPresent} icon={UserX} tone="warning" />
        </StaggerItem>
        <StaggerItem>
          <StatCard label="Kehadiran" value={stats.attendancePct} suffix="%" icon={Percent} />
        </StaggerItem>
      </Stagger>

      <Card className="shadow-soft">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SearchInput placeholder="Cari nama karyawan…" />
            <AttendanceFilters />
          </div>

          {records.length === 0 ? (
            <EmptyState
              illustration={<EmptyIllustration />}
              title="Tidak ada data absensi"
              description="Belum ada catatan kehadiran untuk filter yang dipilih."
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead>Karyawan</TableHead>
                      <TableHead>Foto</TableHead>
                      <TableHead className="hidden sm:table-cell">Tanggal</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead className="hidden md:table-cell">Lokasi</TableHead>
                      <TableHead className="hidden lg:table-cell">Keterangan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                {getInitials(r.user.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{r.user.fullName}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                @{r.user.username}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <PhotoThumb
                            photoUrl={r.photoUrl}
                            name={r.user.fullName}
                            address={r.address}
                            latitude={r.latitude}
                            longitude={r.longitude}
                            attendanceTime={r.attendanceTime.toISOString()}
                          />
                        </TableCell>
                        <TableCell className="hidden whitespace-nowrap sm:table-cell">
                          {formatDate(r.attendanceTime)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-medium">
                          {formatTime(r.attendanceTime)}
                        </TableCell>
                        <TableCell className="hidden max-w-[16rem] md:table-cell">
                          <span className="flex items-start gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="line-clamp-2">
                              {r.address ?? "—"}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden max-w-[14rem] lg:table-cell">
                          {r.notes ? (
                            <span className="flex items-start gap-1.5 text-sm text-muted-foreground">
                              <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span className="line-clamp-2">{r.notes}</span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <PaginationControl
                page={page}
                totalPages={totalPages}
                total={total}
                pageSize={pageSize}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

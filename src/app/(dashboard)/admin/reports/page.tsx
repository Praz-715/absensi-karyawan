import type { Metadata } from "next";
import { FileSpreadsheet, ClipboardList, Users, CalendarRange } from "lucide-react";
import { getAttendanceForExport } from "@/lib/queries";
import { resolveRange } from "@/lib/date-range";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ReportFilters } from "@/components/reports/report-filters";
import {
  ExportButtons,
  type ReportRow,
} from "@/components/reports/export-buttons";
import { EmptyState } from "@/components/empty-state";
import { AnalyticsIllustration } from "@/components/illustrations";
import { FadeIn } from "@/components/motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Laporan & Ekspor" };
export const dynamic = "force-dynamic";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const { from, to, label } = resolveRange(sp);

  const records = await getAttendanceForExport({ from, to, sort: "desc" });

  const rows: ReportRow[] = records.map((r) => ({
    name: r.user.fullName,
    date: formatDate(r.attendanceTime),
    time: formatTime(r.attendanceTime),
    address: r.address ?? "-",
    notes: r.notes ?? "-",
  }));

  const uniqueEmployees = new Set(records.map((r) => r.user.username)).size;
  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME ?? "Perusahaan Anda";

  const meta = {
    companyName,
    rangeLabel: label,
    generatedAt: formatDateTime(new Date()),
    totalRecords: records.length,
    uniqueEmployees,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan & Ekspor"
        description="Hasilkan laporan kehadiran dalam format Excel atau PDF."
        icon={FileSpreadsheet}
        action={<ExportButtons rows={rows} meta={meta} />}
      />

      <FadeIn>
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Filter Periode</CardTitle>
          </CardHeader>
          <CardContent>
            <ReportFilters />
          </CardContent>
        </Card>
      </FadeIn>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Periode" value={label} icon={CalendarRange} tone="muted" />
        <StatCard label="Total Absensi" value={meta.totalRecords} icon={ClipboardList} />
        <StatCard
          label="Karyawan Terlibat"
          value={meta.uniqueEmployees}
          icon={Users}
          tone="success"
        />
      </div>

      <FadeIn delay={0.05}>
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Pratinjau Data</CardTitle>
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <EmptyState
                illustration={<AnalyticsIllustration />}
                title="Tidak ada data untuk periode ini"
                description="Pilih rentang tanggal lain atau pastikan ada absensi pada periode tersebut."
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead className="w-12">No</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead className="hidden md:table-cell">Alamat</TableHead>
                      <TableHead className="hidden lg:table-cell">Keterangan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.slice(0, 50).map((r, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                        <TableCell className="font-medium">{r.name}</TableCell>
                        <TableCell className="whitespace-nowrap">{r.date}</TableCell>
                        <TableCell className="whitespace-nowrap">{r.time}</TableCell>
                        <TableCell className="hidden max-w-[20rem] md:table-cell">
                          <span className="line-clamp-1 text-muted-foreground">
                            {r.address}
                          </span>
                        </TableCell>
                        <TableCell className="hidden max-w-[14rem] lg:table-cell">
                          <span className="line-clamp-1 text-muted-foreground">
                            {r.notes}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {rows.length > 50 && (
                  <p className="border-t border-border/60 px-4 py-2.5 text-center text-xs text-muted-foreground">
                    Menampilkan 50 dari {rows.length} baris. Unduh file untuk data
                    lengkap.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}

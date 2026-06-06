import type { Metadata } from "next";
import { History, MapPin, Clock, StickyNote } from "lucide-react";
import { requireWorker } from "@/lib/session";
import { getWorkerHistory } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { MonthFilter } from "@/components/dashboard/month-filter";
import { PaginationControl } from "@/components/dashboard/pagination-control";
import { PhotoThumb } from "@/components/dashboard/photo-thumb";
import { EmptyState } from "@/components/empty-state";
import { EmptyIllustration } from "@/components/illustrations";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime } from "@/lib/format";

export const metadata: Metadata = { title: "Riwayat Absensi" };
export const dynamic = "force-dynamic";

export default async function WorkerHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; page?: string }>;
}) {
  const user = await requireWorker();
  const sp = await searchParams;
  const month = sp.month;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const { records, total, totalPages, pageSize } = await getWorkerHistory({
    userId: user.id,
    month,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Absensi"
        description="Catatan kehadiran pribadi Anda."
        icon={History}
        action={<MonthFilter />}
      />

      <Card className="shadow-soft">
        <CardContent className="space-y-4 pt-6">
          {records.length === 0 ? (
            <EmptyState
              illustration={<EmptyIllustration />}
              title={month ? "Tidak ada data" : "Belum ada riwayat"}
              description={
                month
                  ? "Tidak ada absensi pada bulan yang dipilih."
                  : "Lakukan absensi pertama Anda dari halaman dashboard."
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead>Foto</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead className="hidden sm:table-cell">Lokasi</TableHead>
                      <TableHead className="hidden md:table-cell">Keterangan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <PhotoThumb
                            photoUrl={r.photoUrl}
                            name={user.fullName}
                            address={r.address}
                            latitude={r.latitude}
                            longitude={r.longitude}
                            attendanceTime={r.attendanceTime.toISOString()}
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-medium">
                          {formatDate(r.attendanceTime)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {formatTime(r.attendanceTime)}
                          </span>
                        </TableCell>
                        <TableCell className="hidden max-w-[18rem] sm:table-cell">
                          <span className="flex items-start gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="line-clamp-2">{r.address ?? "—"}</span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden max-w-[14rem] md:table-cell">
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

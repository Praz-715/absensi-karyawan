import type { Metadata } from "next";
import { Users, UserPlus, ShieldCheck } from "lucide-react";
import { getUsers } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { PaginationControl } from "@/components/dashboard/pagination-control";
import { EmptyState } from "@/components/empty-state";
import { EmployeesIllustration } from "@/components/illustrations";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, getInitials } from "@/lib/format";
import { UserFormDialog } from "./user-form-dialog";
import { UserRowActions } from "./user-row-actions";

export const metadata: Metadata = { title: "Manajemen Karyawan" };
export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [{ users, total, totalPages, pageSize }, currentUser] = await Promise.all([
    getUsers({ q, page }),
    getCurrentUser(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Karyawan"
        description="Kelola akun karyawan dan administrator."
        icon={Users}
        action={
          <UserFormDialog
            mode="create"
            trigger={
              <Button>
                <UserPlus className="h-4 w-4" /> Tambah Karyawan
              </Button>
            }
          />
        }
      />

      <Card className="shadow-soft">
        <CardContent className="space-y-4 pt-6">
          <div className="flex items-center justify-between gap-3">
            <SearchInput placeholder="Cari nama atau username…" />
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {total} pengguna
            </Badge>
          </div>

          {users.length === 0 ? (
            <EmptyState
              illustration={<EmployeesIllustration />}
              title={q ? "Tidak ada hasil" : "Belum ada karyawan"}
              description={
                q
                  ? `Tidak ditemukan pengguna untuk "${q}".`
                  : "Tambahkan karyawan pertama untuk mulai mencatat kehadiran."
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead>Karyawan</TableHead>
                      <TableHead className="hidden sm:table-cell">Username</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="hidden md:table-cell">Absensi</TableHead>
                      <TableHead className="hidden lg:table-cell">Dibuat</TableHead>
                      <TableHead className="w-12 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                {getInitials(u.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{u.fullName}</p>
                              <p className="truncate text-xs text-muted-foreground sm:hidden">
                                @{u.username}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">
                          @{u.username}
                        </TableCell>
                        <TableCell>
                          {u.role === "ADMIN" ? (
                            <Badge className="gap-1 bg-primary/10 text-primary hover:bg-primary/15">
                              <ShieldCheck className="h-3 w-3" /> Admin
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Karyawan</Badge>
                          )}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">
                          {u._count.attendances}x
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground">
                          {formatDate(u.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <UserRowActions
                            user={{
                              id: u.id,
                              fullName: u.fullName,
                              username: u.username,
                              role: u.role,
                            }}
                            isSelf={currentUser?.id === u.id}
                          />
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

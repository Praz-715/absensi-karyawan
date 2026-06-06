"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  FileSpreadsheet,
  CalendarCheck,
  History,
  Menu,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type NavItem = { href: string; label: string; icon: LucideIcon };

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/attendance", label: "Monitoring Absensi", icon: ClipboardList },
  { href: "/admin/users", label: "Manajemen Karyawan", icon: Users },
  { href: "/admin/reports", label: "Laporan & Ekspor", icon: FileSpreadsheet },
];

const WORKER_NAV: NavItem[] = [
  { href: "/worker", label: "Dashboard", icon: LayoutDashboard },
  { href: "/worker/history", label: "Riwayat Absensi", icon: History },
];

function NavLinks({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === pathname ||
          (item.href !== "/admin" &&
            item.href !== "/worker" &&
            pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <item.icon
              className={cn(
                "h-4.5 w-4.5 shrink-0",
                active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  role,
  fullName,
  username,
  children,
}: {
  role: "ADMIN" | "WORKER";
  fullName: string;
  username: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const items = role === "ADMIN" ? ADMIN_NAV : WORKER_NAV;

  return (
    <div className="flex min-h-dvh bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border/60 bg-sidebar px-4 py-5 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <div className="mt-7 flex-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Menu
          </p>
          <NavLinks items={items} pathname={pathname} />
        </div>
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-transparent p-4">
          <CalendarCheck className="h-5 w-5 text-primary" />
          <p className="mt-2 text-xs font-medium">
            {role === "ADMIN" ? "Panel Administrator" : "Portal Karyawan"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {role === "ADMIN"
              ? "Kelola karyawan & laporan kehadiran."
              : "Catat kehadiran harian Anda."}
          </p>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 glass-strong px-4 sm:px-6">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Navigasi</SheetTitle>
              <div className="px-4 py-5">
                <Logo />
                <div className="mt-6">
                  <NavLinks
                    items={items}
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <Logo showText={false} />
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <UserMenu fullName={fullName} username={username} role={role} />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

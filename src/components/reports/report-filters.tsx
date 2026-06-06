"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PRESETS = [
  { value: "today", label: "Hari Ini" },
  { value: "week", label: "Minggu Ini" },
  { value: "month", label: "Bulan Ini" },
  { value: "custom", label: "Kustom" },
] as const;

export function ReportFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const range = searchParams.get("range") ?? "today";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  function update(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-border/60 bg-muted/40 p-1">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => update({ range: p.value })}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              range === p.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {range === "custom" && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="rfrom" className="text-xs text-muted-foreground">
              Dari
            </Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="rfrom"
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => update({ from: e.target.value || null })}
                className="w-[10.5rem] pl-9"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="rto" className="text-xs text-muted-foreground">
              Sampai
            </Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="rto"
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => update({ to: e.target.value || null })}
                className="w-[10.5rem] pl-9"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

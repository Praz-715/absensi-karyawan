import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

type Tone = "primary" | "success" | "warning" | "muted";

const toneMap: Record<Tone, { bg: string; text: string; ring: string }> = {
  primary: { bg: "bg-primary/10", text: "text-primary", ring: "ring-primary/20" },
  success: { bg: "bg-success/10", text: "text-success", ring: "ring-success/20" },
  warning: { bg: "bg-warning/15", text: "text-warning", ring: "ring-warning/25" },
  muted: { bg: "bg-muted", text: "text-muted-foreground", ring: "ring-border" },
};

export function StatCard({
  label,
  value,
  suffix,
  icon: Icon,
  tone = "primary",
  hint,
}: {
  label: string;
  value: React.ReactNode;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: Tone;
  hint?: string;
}) {
  const t = toneMap[tone];
  return (
    <Card className="relative overflow-hidden p-5 shadow-soft transition-shadow hover:shadow-glow/40">
      <div
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-40 blur-2xl",
          t.bg
        )}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {value}
            {suffix && (
              <span className="ml-1 text-base font-medium text-muted-foreground">
                {suffix}
              </span>
            )}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1",
            t.bg,
            t.text,
            t.ring
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}

import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { formatDate } from "@/lib/format";

export type RangePreset = "today" | "week" | "month" | "custom";

export function resolveRange(params: {
  range?: string;
  from?: string;
  to?: string;
}): { preset: RangePreset; from: Date; to: Date; label: string } {
  const now = new Date();
  const preset = (params.range as RangePreset) ?? "today";

  switch (preset) {
    case "week": {
      const from = startOfWeek(now, { weekStartsOn: 1 });
      const to = endOfWeek(now, { weekStartsOn: 1 });
      return { preset, from, to, label: `${formatDate(from)} – ${formatDate(to)}` };
    }
    case "month": {
      const from = startOfMonth(now);
      const to = endOfMonth(now);
      return { preset, from, to, label: `${formatDate(from)} – ${formatDate(to)}` };
    }
    case "custom": {
      const from = params.from ? startOfDay(new Date(params.from)) : startOfDay(now);
      const to = params.to ? endOfDay(new Date(params.to)) : endOfDay(now);
      return { preset, from, to, label: `${formatDate(from)} – ${formatDate(to)}` };
    }
    case "today":
    default:
      return {
        preset: "today",
        from: startOfDay(now),
        to: endOfDay(now),
        label: formatDate(now),
      };
  }
}

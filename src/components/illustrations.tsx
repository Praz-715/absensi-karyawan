/**
 * Hand-built SVG illustrations — no stock art.
 * Each uses the theme palette via CSS variables so they adapt to light/dark.
 */
import { cn } from "@/lib/utils";

type IllustrationProps = {
  className?: string;
};

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-grad`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="var(--primary)" />
        <stop offset="100%" stopColor="oklch(0.6 0.2 320)" />
      </linearGradient>
      <linearGradient id={`${id}-soft`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
      </linearGradient>
    </defs>
  );
}

/** Attendance — a clock + check badge. */
export function AttendanceIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Ilustrasi absensi"
    >
      <Defs id="att" />
      <ellipse cx="120" cy="178" rx="86" ry="12" fill="url(#att-soft)" />
      <circle cx="108" cy="92" r="62" fill="url(#att-soft)" />
      <circle cx="108" cy="92" r="48" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <circle cx="108" cy="92" r="48" stroke="url(#att-grad)" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" opacity="0.7" />
      <path d="M108 64v28l18 12" stroke="url(#att-grad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="108" cy="92" r="4" fill="var(--primary)" />
      <g transform="translate(150 118)">
        <circle cx="22" cy="22" r="24" fill="url(#att-grad)" />
        <path d="M12 22l7 7 13-14" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Employee management — stacked people cards. */
export function EmployeesIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Ilustrasi manajemen karyawan"
    >
      <Defs id="emp" />
      <ellipse cx="120" cy="178" rx="92" ry="12" fill="url(#emp-soft)" />
      <rect x="40" y="58" width="120" height="86" rx="14" fill="var(--card)" stroke="var(--border)" strokeWidth="2" transform="rotate(-6 100 100)" />
      <rect x="64" y="44" width="120" height="86" rx="14" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <circle cx="92" cy="80" r="16" fill="url(#emp-grad)" />
      <path d="M72 112c0-11 9-18 20-18s20 7 20 18" fill="var(--primary)" opacity="0.25" />
      <rect x="120" y="70" width="50" height="8" rx="4" fill="var(--muted-foreground)" opacity="0.4" />
      <rect x="120" y="86" width="38" height="8" rx="4" fill="var(--muted-foreground)" opacity="0.25" />
      <g transform="translate(150 120)">
        <circle cx="20" cy="20" r="22" fill="url(#emp-grad)" />
        <path d="M20 11v18M11 20h18" stroke="white" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Analytics — bars + trend line. */
export function AnalyticsIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Ilustrasi analitik"
    >
      <Defs id="ana" />
      <ellipse cx="120" cy="178" rx="92" ry="12" fill="url(#ana-soft)" />
      <rect x="36" y="36" width="168" height="120" rx="16" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <rect x="60" y="104" width="20" height="34" rx="5" fill="var(--primary)" opacity="0.35" />
      <rect x="92" y="86" width="20" height="52" rx="5" fill="var(--primary)" opacity="0.55" />
      <rect x="124" y="68" width="20" height="70" rx="5" fill="url(#ana-grad)" />
      <rect x="156" y="92" width="20" height="46" rx="5" fill="var(--primary)" opacity="0.45" />
      <path d="M60 100l32-18 32-14 32 8" stroke="url(#ana-grad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="124" cy="68" r="5" fill="var(--primary)" stroke="var(--card)" strokeWidth="2.5" />
    </svg>
  );
}

/** Empty data — minimal box / inbox. */
export function EmptyIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 180"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Data kosong"
    >
      <Defs id="emt" />
      <ellipse cx="120" cy="158" rx="80" ry="11" fill="url(#emt-soft)" />
      <path d="M70 78h100l16 34v34a8 8 0 01-8 8H62a8 8 0 01-8-8v-34l16-34z" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <path d="M54 112h44a8 8 0 018 8 14 14 0 0028 0 8 8 0 018-8h44" stroke="var(--border)" strokeWidth="2" fill="none" />
      <path d="M70 78h100l16 34h-40a8 8 0 00-8 8 14 14 0 01-28 0 8 8 0 00-8-8H54l16-34z" fill="url(#emt-soft)" />
      <circle cx="120" cy="58" r="4" fill="var(--primary)" opacity="0.5" />
      <circle cx="96" cy="66" r="3" fill="var(--primary)" opacity="0.35" />
      <circle cx="146" cy="64" r="3" fill="var(--primary)" opacity="0.35" />
    </svg>
  );
}

/** Camera — for the attendance capture empty state. */
export function CameraIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 180"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Kamera"
    >
      <Defs id="cam" />
      <ellipse cx="120" cy="158" rx="74" ry="10" fill="url(#cam-soft)" />
      <rect x="58" y="62" width="124" height="84" rx="16" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <path d="M96 62l8-14h32l8 14" fill="none" stroke="var(--border)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="120" cy="104" r="26" fill="url(#cam-soft)" stroke="url(#cam-grad)" strokeWidth="3" />
      <circle cx="120" cy="104" r="12" fill="url(#cam-grad)" />
      <circle cx="164" cy="80" r="4" fill="var(--primary)" />
    </svg>
  );
}

/** Auth / shield lock — for the login page. */
export function SecureIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 220"
      fill="none"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Keamanan"
    >
      <Defs id="sec" />
      <ellipse cx="120" cy="198" rx="80" ry="12" fill="url(#sec-soft)" />
      <path d="M120 32l64 24v52c0 44-28 70-64 84-36-14-64-40-64-84V56l64-24z" fill="url(#sec-soft)" stroke="url(#sec-grad)" strokeWidth="3" />
      <rect x="98" y="104" width="44" height="38" rx="8" fill="var(--card)" stroke="url(#sec-grad)" strokeWidth="3" />
      <path d="M106 104v-10a14 14 0 0128 0v10" stroke="url(#sec-grad)" strokeWidth="3" fill="none" />
      <circle cx="120" cy="120" r="5" fill="var(--primary)" />
      <path d="M120 124v8" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

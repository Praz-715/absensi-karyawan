import type { Metadata } from "next";
import { LogIn, ShieldCheck, MapPin, Camera } from "lucide-react";
import { Logo } from "@/components/logo";
import { SecureIllustration } from "@/components/illustrations";
import { FadeIn } from "@/components/motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

const features = [
  { icon: Camera, label: "Absensi dengan kamera langsung" },
  { icon: MapPin, label: "Verifikasi lokasi GPS otomatis" },
  { icon: ShieldCheck, label: "Aman & terenkripsi" },
];

export default function LoginPage() {
  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME ?? "Perusahaan Anda";

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      {/* Left — brand / illustration (desktop) */}
      <div className="relative hidden overflow-hidden gradient-mesh lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo />
        <FadeIn className="mx-auto w-full max-w-md">
          <SecureIllustration className="mx-auto w-72 text-primary" />
          <h2 className="mt-8 text-center text-2xl font-semibold tracking-tight">
            Kelola kehadiran tim dengan mudah
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Sistem absensi modern berbasis kamera & lokasi, lengkap dengan
            laporan otomatis.
          </p>
          <ul className="mt-8 space-y-3">
            {features.map((f) => (
              <li key={f.label} className="flex items-center gap-3 text-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="h-4.5 w-4.5" />
                </span>
                <span className="text-foreground/80">{f.label}</span>
              </li>
            ))}
          </ul>
        </FadeIn>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {companyName}
        </p>
      </div>

      {/* Right — form */}
      <div className="relative flex flex-col items-center justify-center gradient-mesh px-5 py-10 lg:bg-background lg:bg-none">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>

        <FadeIn className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center text-center lg:hidden">
            <Logo />
          </div>

          <Card className="glass border-border/60 shadow-soft">
            <CardHeader className="space-y-1">
              <div className="mb-1 hidden h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary lg:flex">
                <LogIn className="h-5 w-5" />
              </div>
              <CardTitle className="text-xl">Selamat datang kembali</CardTitle>
              <CardDescription>
                Masuk ke akun Anda untuk melanjutkan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>

          <div className="mt-6 rounded-xl border border-dashed border-border/70 bg-muted/40 p-4 text-xs text-muted-foreground">
            <p className="font-medium text-foreground/80">Akun demo</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <div>
                <span className="text-muted-foreground">Admin</span>
                <br />
                <code className="text-foreground/90">admin / Admin123!</code>
              </div>
              <div>
                <span className="text-muted-foreground">Karyawan</span>
                <br />
                <code className="text-foreground/90">budi / Worker123!</code>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

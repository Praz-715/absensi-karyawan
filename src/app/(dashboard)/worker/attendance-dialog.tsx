"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  RefreshCw,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  SwitchCamera,
  CameraOff,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { submitAttendance } from "@/app/actions/attendance";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Coords = { latitude: number; longitude: number };

export function AttendanceDialog({ trigger }: { trigger: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = React.useState<"user" | "environment">("user");
  const [cameraReady, setCameraReady] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);

  const [photo, setPhoto] = React.useState<string | null>(null);

  const [coords, setCoords] = React.useState<Coords | null>(null);
  const [address, setAddress] = React.useState<string | null>(null);
  const [locating, setLocating] = React.useState(false);
  const [locationError, setLocationError] = React.useState<string | null>(null);

  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  // ── Camera lifecycle ───────────────────────────────────
  const stopCamera = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  }, []);

  const startCamera = React.useCallback(async () => {
    setCameraError(null);
    setCameraReady(false);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Perangkat tidak mendukung kamera.");
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError") {
        setCameraError("Akses kamera ditolak. Izinkan kamera di pengaturan browser.");
      } else if (name === "NotFoundError") {
        setCameraError("Kamera tidak ditemukan pada perangkat ini.");
      } else {
        setCameraError("Tidak dapat mengakses kamera.");
      }
    }
  }, [facingMode, stopCamera]);

  // Start/stop camera based on dialog + photo state
  React.useEffect(() => {
    if (open && !photo) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open, photo, startCamera, stopCamera]);

  // ── Geolocation ────────────────────────────────────────
  const fetchLocation = React.useCallback(() => {
    setLocationError(null);
    setAddress(null);
    if (!("geolocation" in navigator)) {
      setLocationError("Perangkat tidak mendukung GPS.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const c = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setCoords(c);
        setLocating(false);
        // Reverse geocode (non-blocking for submission)
        try {
          const res = await fetch(
            `/api/geocode?lat=${c.latitude}&lng=${c.longitude}`
          );
          if (res.ok) {
            const data = (await res.json()) as { address: string | null };
            setAddress(data.address);
          }
        } catch {
          /* ignore — coordinates are enough */
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError("Akses lokasi ditolak. Izinkan lokasi untuk melanjutkan.");
        } else {
          setLocationError("Gagal mendapatkan lokasi. Coba lagi.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }, []);

  React.useEffect(() => {
    if (open && !coords) fetchLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ── Capture ────────────────────────────────────────────
  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !cameraReady) return;

    const maxDim = 720;
    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 720;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const w = Math.round(vw * scale);
    const h = Math.round(vh * scale);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror front camera so the capture matches the preview
    if (facingMode === "user") {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
    setPhoto(dataUrl);
  }

  function retake() {
    setPhoto(null);
  }

  // ── Reset on close ─────────────────────────────────────
  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setPhoto(null);
      setNotes("");
      setCoords(null);
      setAddress(null);
      setLocationError(null);
      setCameraError(null);
    }
  }

  // ── Submit ─────────────────────────────────────────────
  const canSubmit = !!photo && !!coords && !submitting;

  async function handleSubmit() {
    if (!photo) {
      toast.error("Foto wajib diambil terlebih dahulu");
      return;
    }
    if (!coords) {
      toast.error("Lokasi wajib diaktifkan");
      return;
    }
    setSubmitting(true);
    const result = await submitAttendance({
      photoUrl: photo,
      latitude: coords.latitude,
      longitude: coords.longitude,
      address,
      notes: notes || null,
    });
    setSubmitting(false);

    if (result.success) {
      toast.success("Absensi berhasil dikirim!", {
        description: "Kehadiran Anda telah tercatat.",
      });
      handleOpenChange(false);
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <span onClick={() => setOpen(true)}>{trigger}</span>
      <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-0 sm:max-w-md">
        <DialogHeader className="border-b border-border/60 px-5 py-4">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" /> Absensi Kehadiran
          </DialogTitle>
          <DialogDescription>
            Ambil foto langsung dan pastikan lokasi aktif.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 px-5 py-5">
          {/* ── Camera / Photo ── */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-1.5">
                Foto
                {photo && <CheckCircle2 className="h-4 w-4 text-success" />}
              </Label>
              {!photo && cameraReady && (
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((m) => (m === "user" ? "environment" : "user"))
                  }
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <SwitchCamera className="h-3.5 w-3.5" /> Balik kamera
                </button>
              )}
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-black">
              {/* Live preview */}
              {!photo && (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={cn(
                      "h-full w-full object-cover",
                      facingMode === "user" && "-scale-x-100",
                      !cameraReady && "opacity-0"
                    )}
                  />
                  {!cameraReady && !cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="text-xs">Memuat kamera…</span>
                    </div>
                  )}
                  {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-white/80">
                      <CameraOff className="h-7 w-7" />
                      <span className="text-xs">{cameraError}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={startCamera}
                        className="mt-1"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Coba lagi
                      </Button>
                    </div>
                  )}
                  {/* viewfinder accents */}
                  {cameraReady && (
                    <div className="pointer-events-none absolute inset-0">
                      <span className="absolute left-3 top-3 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-white/70" />
                      <span className="absolute right-3 top-3 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-white/70" />
                      <span className="absolute bottom-3 left-3 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-white/70" />
                      <span className="absolute bottom-3 right-3 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-white/70" />
                    </div>
                  )}
                </>
              )}

              {/* Captured photo */}
              <AnimatePresence>
                {photo && (
                  <motion.div
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt="Foto absensi"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-success px-2 py-0.5 text-[11px] font-medium text-success-foreground">
                      <CheckCircle2 className="h-3 w-3" /> Tersimpan
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Capture / retake controls */}
            {!photo ? (
              <Button
                type="button"
                onClick={capturePhoto}
                disabled={!cameraReady}
                className="w-full"
                size="lg"
              >
                <Camera className="h-4 w-4" /> Ambil Foto
              </Button>
            ) : (
              <Button
                type="button"
                onClick={retake}
                variant="outline"
                className="w-full"
              >
                <RefreshCw className="h-4 w-4" /> Ambil Ulang
              </Button>
            )}
          </section>

          {/* ── Location ── */}
          <section className="space-y-2">
            <Label className="flex items-center gap-1.5">
              Lokasi
              {coords && <CheckCircle2 className="h-4 w-4 text-success" />}
            </Label>
            <div
              className={cn(
                "rounded-xl border p-3 text-sm",
                locationError
                  ? "border-destructive/40 bg-destructive/5"
                  : "border-border/60 bg-muted/40"
              )}
            >
              {locating ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Mendapatkan lokasi…
                </div>
              ) : locationError ? (
                <div className="space-y-2">
                  <p className="flex items-start gap-2 text-destructive">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    {locationError}
                  </p>
                  <Button size="sm" variant="outline" onClick={fetchLocation}>
                    <RefreshCw className="h-3.5 w-3.5" /> Coba lagi
                  </Button>
                </div>
              ) : coords ? (
                <div className="space-y-1.5">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-foreground/90">
                      {address ?? "Mengambil alamat…"}
                    </span>
                  </p>
                  <p className="pl-6 font-mono text-xs text-muted-foreground">
                    {coords.latitude.toFixed(6)}, {coords.longitude.toFixed(6)}
                  </p>
                </div>
              ) : (
                <Button size="sm" variant="outline" onClick={fetchLocation}>
                  <MapPin className="h-3.5 w-3.5" /> Aktifkan Lokasi
                </Button>
              )}
            </div>
          </section>

          {/* ── Notes ── */}
          <section className="space-y-2">
            <Label htmlFor="notes">
              Keterangan{" "}
              <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tambahkan keterangan jika diperlukan"
              maxLength={500}
              rows={3}
            />
          </section>

          {/* Validation hint */}
          {(!photo || !coords) && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5" />
              {!photo && !coords
                ? "Ambil foto dan aktifkan lokasi untuk mengirim."
                : !photo
                  ? "Ambil foto terlebih dahulu."
                  : "Aktifkan lokasi terlebih dahulu."}
            </p>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-border/60 bg-background/80 px-5 py-4 backdrop-blur">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full"
            size="lg"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Mengirim…
              </>
            ) : (
              <>
                <Send className="h-4 w-4" /> Kirim Absensi
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import * as React from "react";
import { MapPin, Clock, ExternalLink, ImageOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/format";

/* eslint-disable @next/next/no-img-element */

export function PhotoThumb({
  photoUrl,
  name,
  address,
  latitude,
  longitude,
  attendanceTime,
}: {
  photoUrl: string;
  name: string;
  address?: string | null;
  latitude: number;
  longitude: number;
  attendanceTime: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [errored, setErrored] = React.useState(false);
  const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative h-11 w-11 overflow-hidden rounded-lg border border-border/60 bg-muted ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Lihat foto absensi ${name}`}
      >
        {errored ? (
          <span className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-4 w-4" />
          </span>
        ) : (
          <img
            src={photoUrl}
            alt={`Absensi ${name}`}
            className="h-full w-full object-cover transition group-hover:scale-110"
            onError={() => setErrored(true)}
          />
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Foto Absensi — {name}</DialogTitle>
            <DialogDescription className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {formatDateTime(attendanceTime)}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-border/60 bg-muted">
            {errored ? (
              <div className="flex aspect-video items-center justify-center text-muted-foreground">
                <ImageOff className="h-8 w-8" />
              </div>
            ) : (
              <img
                src={photoUrl}
                alt={`Absensi ${name}`}
                className="max-h-[60vh] w-full object-contain"
              />
            )}
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="text-muted-foreground">
                {address ?? "Alamat tidak tersedia"}
              </span>
            </p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Buka di Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <p className="font-mono text-xs text-muted-foreground">
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * Reverse-geocode a coordinate pair to a human-readable address using the
 * free OpenStreetMap Nominatim service. Called server-side so we can set a
 * proper User-Agent (required by Nominatim's usage policy).
 */
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json({ error: "Koordinat tidak valid" }, { status: 400 });
  }

  // Rate limit reverse-geocode calls (Nominatim allows ~1 req/sec)
  const ip = getClientIp(request.headers);
  const limited = rateLimit(`geocode:${ip}`, 20, 60_000);
  if (!limited.success) {
    return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&accept-language=id`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "AbsensiKaryawan/1.0 (attendance app)",
      },
      // Don't let a slow geocode hang the request forever
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error("geocode failed");
    const data = (await res.json()) as { display_name?: string };
    return NextResponse.json({
      address: data.display_name ?? null,
    });
  } catch {
    // Non-fatal: the client can still submit with raw coordinates.
    return NextResponse.json({ address: null });
  }
}

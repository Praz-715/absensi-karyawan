import { put } from "@vercel/blob";

/**
 * Persist a captured attendance photo.
 *
 * If a Vercel Blob token is configured, the base64 data URL is uploaded and a
 * public CDN URL is returned. Otherwise we fall back to storing the data URL
 * directly (acceptable for local dev — see README for production guidance).
 */
export async function storeAttendancePhoto(
  dataUrl: string,
  userId: string
): Promise<string> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;

  const match = dataUrl.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Format foto tidak valid");
  }
  const [, mime, b64] = match;

  // Guard against oversized payloads (~2.6MB base64 ≈ 2MB binary)
  if (b64.length > 2_800_000) {
    throw new Error("Ukuran foto terlalu besar");
  }

  if (!token) {
    // Local fallback — keep the data URL.
    return dataUrl;
  }

  const buffer = Buffer.from(b64, "base64");
  const ext = mime.split("/")[1] ?? "jpg";
  const filename = `attendance/${userId}/${Date.now()}-${Math.round(
    performance.now()
  )}.${ext}`;

  const blob = await put(filename, buffer, {
    access: "public",
    contentType: mime,
    token,
  });
  return blob.url;
}

import { normalizeTelegram } from "@/lib/waitlist/telegram";
import { saveWaitlistEntry } from "@/lib/waitlist/store";
export const runtime = "nodejs";
// Small, single-process backpressure for the VPS deployment. No IP/contact logs.
let windowStart = 0;
let accepted = 0;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || request.url,
  ).origin;
  if (
    !origin ||
    origin !== expectedOrigin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return Response.json({ error: "REQUEST_DENIED" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "INVALID_REQUEST" }, { status: 415 });
  }
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 1024) {
      await reader.cancel();
      return Response.json({ error: "REQUEST_TOO_LARGE" }, { status: 413 });
    }
    chunks.push(value);
  }
  let body: { telegram?: unknown; website?: unknown };
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    body.website
  ) {
    return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }
  const telegram = normalizeTelegram(body.telegram);
  if (!telegram)
    return Response.json({ error: "INVALID_TELEGRAM" }, { status: 400 });
  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    accepted = 0;
  }
  if (accepted >= 60)
    return Response.json(
      { error: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  accepted += 1;
  try {
    await saveWaitlistEntry(telegram);
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "STORAGE_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

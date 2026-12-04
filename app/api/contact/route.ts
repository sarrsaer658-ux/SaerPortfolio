import { z } from "zod";

const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5).max(4000),
  website: z.string().max(200).optional().default(""),
});

type RateEntry = { count: number; resetAt: number };
const rateState = globalThis as typeof globalThis & { __portfolioContactRate?: Map<string, RateEntry> };
const rateLimit = rateState.__portfolioContactRate ??= new Map<string, RateEntry>();
const windowMs = 10 * 60 * 1000;
const maxRequests = 4;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() ?? request.headers.get("host");
      if (!host || new URL(origin).host !== host) return Response.json({ error: "invalid_origin" }, { status: 403 });
    } catch {
      return Response.json({ error: "invalid_origin" }, { status: 403 });
    }
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) return Response.json({ error: "payload_too_large" }, { status: 413 });

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "invalid_fields" }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true });

  const ip = (request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "").split(",")[0].trim();
  if (ip) {
    const now = Date.now();
    const current = rateLimit.get(ip);
    if (current && current.resetAt > now && current.count >= maxRequests) {
      return Response.json({ error: "too_many_requests" }, { status: 429 });
    }
    rateLimit.set(ip, current && current.resetAt > now ? { count: current.count + 1, resetAt: current.resetAt } : { count: 1, resetAt: now + windowMs });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) return Response.json({ error: "email_not_configured" }, { status: 503 });

  const to = process.env.CONTACT_TO_EMAIL?.trim() || "saersarr.digital@gmail.com";
  const { fullName, email, subject, message } = parsed.data;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio — ${subject}`,
        text: `Nom : ${fullName}\nE-mail : ${email}\nObjet : ${subject}\n\n${message}`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return Response.json({ error: "email_delivery_failed" }, { status: 502 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "email_delivery_failed" }, { status: 502 });
  }
}

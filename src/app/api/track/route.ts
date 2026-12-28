import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const TYPES = ["page_view", "whatsapp_click", "call_click", "add_to_order", "order_submit", "wholesale_submit", "contact_submit"] as const;
const schema = z.object({
  type: z.enum(TYPES),
  productId: z.string().max(120).optional(),
  recipeId: z.string().max(120).optional(),
  path: z.string().max(500).default(""),
  referrer: z.string().max(500).default(""),
  utm: z.record(z.string(), z.string().max(200)).nullable().optional(),
  visitorId: z.string().max(64).default(""),
  sessionId: z.string().max(64).default(""),
});

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp/i;

function sourceOf(referrer: string, utm?: Record<string, string> | null) {
  const s = utm?.utm_source?.toLowerCase();
  if (s) return s.slice(0, 40);
  if (utm?.fbclid) return "facebook";
  if (utm?.gclid) return "google";
  if (utm?.ttclid) return "tiktok";
  if (!referrer) return "direct";
  try {
    const h = new URL(referrer).hostname.replace(/^www\./, "");
    for (const k of ["google", "facebook", "instagram", "tiktok", "youtube", "bing", "twitter", "x.com", "linkedin", "snapchat"]) if (h.includes(k)) return k === "x.com" ? "twitter" : k;
    return h.slice(0, 40);
  } catch { return "other"; }
}

function deviceOf(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT.test(ua)) return new NextResponse(null, { status: 204 });
  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(JSON.parse(await req.text()));
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  try {
    await db.event.create({
      data: {
        type: data.type, productId: data.productId || null, recipeId: data.recipeId || null,
        path: data.path, referrer: data.referrer, source: sourceOf(data.referrer, data.utm), utm: data.utm ?? undefined,
        device: deviceOf(ua), visitorId: data.visitorId, sessionId: data.sessionId,
      },
    });
  } catch (e) {
    console.warn("[track]", (e as Error).message);
  }
  return new NextResponse(null, { status: 204 });
}

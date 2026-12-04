"use client";

/**
 * First-party event tracking. Anonymous visitor id (localStorage) + session id (sessionStorage);
 * UTM parameters from the landing URL are kept for the session and attached to events and form submissions.
 */
export type TrackType = "page_view" | "whatsapp_click" | "call_click" | "add_to_order" | "order_submit" | "wholesale_submit" | "contact_submit";

const VID = "adurio-vid";
const SID = "adurio-sid";
const UTM = "adurio-utm";
const REF = "adurio-ref";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid", "ttclid"];

const rid = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`);

function store(s: Storage | undefined, key: string, make: () => string) {
  try {
    let v = s?.getItem(key);
    if (!v) { v = make(); s?.setItem(key, v); }
    return v;
  } catch { return ""; }
}

/** Reads UTMs from the current URL (first touch wins for the session) and the external referrer. */
export function captureAttribution() {
  try {
    const p = new URLSearchParams(location.search);
    const utm: Record<string, string> = {};
    for (const k of UTM_KEYS) { const v = p.get(k); if (v) utm[k] = v.slice(0, 200); }
    if (Object.keys(utm).length && !sessionStorage.getItem(UTM)) sessionStorage.setItem(UTM, JSON.stringify(utm));
    if (!sessionStorage.getItem(REF)) {
      const ext = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : "";
      sessionStorage.setItem(REF, ext.slice(0, 500));
    }
  } catch { /* private mode */ }
}

export function attribution(): { utm: Record<string, string> | null; referrer: string } {
  try {
    const raw = sessionStorage.getItem(UTM);
    return { utm: raw ? JSON.parse(raw) : null, referrer: sessionStorage.getItem(REF) ?? "" };
  } catch { return { utm: null, referrer: "" }; }
}

export function track(type: TrackType, extra: { productId?: string; recipeId?: string } = {}) {
  if (typeof window === "undefined") return;
  const { utm, referrer } = attribution();
  const body = JSON.stringify({
    type, ...extra, path: location.pathname, referrer, utm,
    visitorId: store(localStorage, VID, rid), sessionId: store(sessionStorage, SID, rid),
  });
  try {
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) throw 0;
  } catch {
    fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }
  // Mirror key events to ad pixels when they are installed.
  const w = window as unknown as { fbq?: (...a: unknown[]) => void; ttq?: { track: (...a: unknown[]) => void }; gtag?: (...a: unknown[]) => void };
  const map: Partial<Record<TrackType, string>> = { whatsapp_click: "Contact", call_click: "Contact", add_to_order: "AddToCart", order_submit: "Lead", wholesale_submit: "Lead", contact_submit: "Contact" };
  const ev = map[type];
  if (ev) {
    w.fbq?.("track", ev);
    w.ttq?.track(ev === "AddToCart" ? "AddToCart" : "Contact");
    w.gtag?.("event", type);
  }
}

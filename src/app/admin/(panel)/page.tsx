import Link from "next/link";
import { clsx } from "clsx";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";

export const metadata = { title: "Overview" };

const RANGES = [7, 30, 90] as const;
const TZ = "Africa/Cairo";

function startOfTodayCairo() {
  const now = new Date();
  const day = now.toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
  const offset = new Date(now.toLocaleString("en-US", { timeZone: TZ })).getTime() - new Date(now.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
  return new Date(new Date(`${day}T00:00:00Z`).getTime() - offset);
}

/** All "now"-relative boundaries for the selected range (Cairo calendar days for the chart). */
function timeWindows(days: number) {
  const now = Date.now();
  const ago = (ms: number) => new Date(now - ms);
  const dayKeys = Array.from({ length: days }, (_, i) => ago((days - 1 - i) * 86400_000).toLocaleDateString("en-CA", { timeZone: TZ }));
  return { since: ago(days * 86400_000), today: startOfTodayCairo(), week: ago(7 * 86400_000), month: ago(30 * 86400_000), fiveMin: ago(5 * 60_000), dayKeys };
}

async function uniqueVisitors(since: Date) {
  const r = await db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT "visitorId") AS n FROM "Event" WHERE type = 'page_view' AND "createdAt" >= ${since} AND "visitorId" <> ''`;
  return Number(r[0]?.n ?? 0);
}

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  const t = await getAT();
  const sp = await searchParams;
  const days = RANGES.find((d) => String(d) === sp.days) ?? 30;
  const { since, today, week, month, fiveMin, dayKeys } = timeWindows(days);

  const [vToday, vWeek, vMonth, vRange, views, activeNow, byType, daily, topProductViews, topProductWa, topProductAdd, topRecipes, sources, devices, governorates, newInbox] = await Promise.all([
    uniqueVisitors(today), uniqueVisitors(week), uniqueVisitors(month), uniqueVisitors(since),
    db.event.count({ where: { type: "page_view", createdAt: { gte: since } } }),
    db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT "visitorId") AS n FROM "Event" WHERE "createdAt" >= ${fiveMin}`.then((r) => Number(r[0]?.n ?? 0)),
    db.event.groupBy({ by: ["type"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
    db.$queryRaw<{ day: string; views: bigint; visitors: bigint }[]>`
      SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${TZ}), 'YYYY-MM-DD') AS day,
             COUNT(*) AS views, COUNT(DISTINCT "visitorId") AS visitors
      FROM "Event" WHERE type = 'page_view' AND "createdAt" >= ${since} GROUP BY 1 ORDER BY 1`,
    db.event.groupBy({ by: ["productId"], where: { type: "page_view", productId: { not: null }, createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { productId: "desc" } }, take: 10 }),
    db.event.groupBy({ by: ["productId"], where: { type: "whatsapp_click", productId: { not: null }, createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { productId: "desc" } }, take: 10 }),
    db.event.groupBy({ by: ["productId"], where: { type: "add_to_order", productId: { not: null }, createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { productId: "desc" } }, take: 10 }),
    db.event.groupBy({ by: ["recipeId"], where: { type: "page_view", recipeId: { not: null }, createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { recipeId: "desc" } }, take: 10 }),
    db.event.groupBy({ by: ["source"], where: { type: "page_view", createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { source: "desc" } }, take: 10 }),
    db.event.groupBy({ by: ["device"], where: { type: "page_view", createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { device: "desc" } } }),
    db.order.groupBy({ by: ["governorate"], where: { createdAt: { gte: since } }, _count: { _all: true }, orderBy: { _count: { governorate: "desc" } }, take: 10 }),
    Promise.all([db.order.count({ where: { status: "NEW" } }), db.wholesaleRequest.count({ where: { status: "NEW" } }), db.contactMessage.count({ where: { status: "NEW" } })]),
  ]);

  const typeCount = (k: string) => byType.find((x) => x.type === k)?._count._all ?? 0;
  const productIds = [...new Set([...topProductViews, ...topProductWa, ...topProductAdd].map((x) => x.productId!))];
  const recipeIds = topRecipes.map((x) => x.recipeId!);
  const [products, recipes] = await Promise.all([
    db.product.findMany({ where: { id: { in: productIds } }, select: { id: true, nameAr: true, nameEn: true } }),
    db.recipe.findMany({ where: { id: { in: recipeIds } }, select: { id: true, titleAr: true } }),
  ]);
  const pName = (id: string | null) => products.find((p) => p.id === id)?.nameAr ?? "—";
  const rName = (id: string | null) => recipes.find((r) => r.id === id)?.titleAr ?? "—";

  // Fill missing days with zero so the chart has an even time axis.
  const series: { day: string; visitors: number; views: number }[] = [];
  for (const day of dayKeys) {
    const row = daily.find((d) => d.day === day);
    series.push({ day, visitors: Number(row?.visitors ?? 0), views: Number(row?.views ?? 0) });
  }
  const [nOrders, nWholesale, nContact] = newInbox;

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader
        title={t("Overview")}
        description={t("First-party analytics from your own site. Numbers start from the day the site went live.")}
        actions={RANGES.map((d) => (
          <Link key={d} href={`/admin?days=${d}`} className={clsx("rounded-pill border px-3 py-1.5 text-sm font-semibold", d === days ? "border-primary bg-primary text-on-primary" : "border-line bg-surface hover:bg-muted")}>
            {d} {t("days")}
          </Link>
        ))}
      />

      {nOrders + nWholesale + nContact > 0 && (
        <Link href="/admin/inbox" className="block rounded-card border border-secondary/40 bg-secondary-soft p-4 font-semibold hover:border-secondary">
          {t("New in your inbox")} — {t("Orders")}: {nOrders} · {t("Wholesale requests")}: {nWholesale} · {t("Messages")}: {nContact} →
        </Link>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Visitors today")} value={vToday} />
        <Stat label={t("Visitors this week")} value={vWeek} />
        <Stat label={t("Visitors this month")} value={vMonth} />
        <Stat label={t("Active now")} value={activeNow} hint={t("last 5 minutes")} live />
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label={t("Unique visitors")} value={vRange} small />
        <Stat label={t("Page views")} value={views} small />
        <Stat label={t("WhatsApp clicks")} value={typeCount("whatsapp_click")} small />
        <Stat label={t("Call clicks")} value={typeCount("call_click")} small />
        <Stat label={t("Orders sent")} value={typeCount("order_submit")} small />
        <Stat label={t("Added to order list")} value={typeCount("add_to_order")} small />
        <Stat label={t("Wholesale requests")} value={typeCount("wholesale_submit")} small />
        <Stat label={t("Messages")} value={typeCount("contact_submit")} small />
      </section>

      <Panel title={t("Daily visitors")}>
        <DailyChart series={series} t={t} />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title={t("Most viewed products")}><Ranked rows={topProductViews.map((x) => ({ label: pName(x.productId), value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("WhatsApp clicks per product")}><Ranked rows={topProductWa.map((x) => ({ label: pName(x.productId), value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("Most added to order list")}><Ranked rows={topProductAdd.map((x) => ({ label: pName(x.productId), value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("Most viewed recipes")}><Ranked rows={topRecipes.map((x) => ({ label: rName(x.recipeId), value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("Traffic sources")}><Ranked rows={sources.map((x) => ({ label: x.source, value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("Devices")}><Ranked rows={devices.map((x) => ({ label: t(x.device), value: x._count._all }))} t={t} /></Panel>
        <Panel title={t("Top governorates (orders)")}><Ranked rows={governorates.map((x) => ({ label: x.governorate, value: x._count._all }))} t={t} /></Panel>
      </div>
    </div>
  );
}

function Stat({ label, value, hint, small, live }: { label: string; value: number; hint?: string; small?: boolean; live?: boolean }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
        {live && <span className="size-2 rounded-full bg-success" aria-hidden />}{label}
      </p>
      <p className={clsx("mt-1 font-black tabular-nums", small ? "text-2xl" : "text-3xl")}>{value.toLocaleString("en")}</p>
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface p-4">
      <h2 className="mb-3 font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Horizontal ranked bars: one hue, value labels in text ink. */
function Ranked({ rows, t }: { rows: { label: string; value: number }[]; t: (k: string) => string }) {
  if (!rows.length) return <p className="text-sm text-ink-muted">{t("No data yet.")}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ol className="space-y-2">
      {rows.map((r, i) => (
        <li key={i} className="text-sm">
          <div className="flex justify-between gap-3"><span className="truncate">{r.label}</span><span className="font-semibold tabular-nums">{r.value.toLocaleString("en")}</span></div>
          <div className="mt-1 h-2 rounded-e-[4px] bg-primary" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
        </li>
      ))}
    </ol>
  );
}

/** Daily unique visitors as columns, with a per-day hover tooltip and a table view for screen readers. */
function DailyChart({ series, t }: { series: { day: string; visitors: number; views: number }[]; t: (k: string) => string }) {
  const max = Math.max(...series.map((s) => s.visitors), 1);
  const total = series.reduce((a, s) => a + s.visitors, 0);
  if (!total) return <p className="text-sm text-ink-muted">{t("No visits recorded yet. Visits appear here once the site is live.")}</p>;
  const label = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <div>
      <div className="flex h-48 items-end gap-[2px] border-b border-line" dir="ltr" aria-hidden>
        {series.map((s) => (
          <div key={s.day} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t-[4px] bg-primary transition group-hover:bg-primary-ink" style={{ height: `${(s.visitors / max) * 100}%`, minHeight: s.visitors ? 2 : 0 }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">
              {label(s.day)}: {s.visitors} {t("visitors")} · {s.views} {t("views")}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-ink-muted" dir="ltr"><span>{label(series[0].day)}</span><span>{label(series[series.length - 1].day)}</span></div>
      <details className="mt-2 text-xs">
        <summary className="cursor-pointer text-ink-muted">{t("Show as table")}</summary>
        <table className="mt-2 w-full"><tbody>{series.map((s) => <tr key={s.day} className="border-t border-line"><td className="py-0.5" dir="ltr">{s.day}</td><td>{s.visitors} {t("visitors")}</td><td>{s.views} {t("views")}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}

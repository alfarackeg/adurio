import { Link } from "@/i18n/navigation";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className={`flex max-w-full items-center gap-1.5 ${it.href ? "" : "max-sm:max-w-[60vw]"}`}>
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? <Link href={it.href} className="hover:text-primary hover:underline">{it.label}</Link> : <span aria-current="page" className="truncate font-semibold text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

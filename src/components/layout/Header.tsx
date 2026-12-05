"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useNavData } from "./NavData";
import { useOrderCount } from "@/lib/order-list";
import { buttonClass } from "@/components/ui/Button";
import {
  ChevronDownIcon, CloseIcon, ListIcon, MenuIcon, PhoneIcon, SearchIcon, WhatsAppIcon, ArrowIcon,
} from "@/components/ui/icons";

type Props = {
  logo: ReactNode;
  whatsappHref: string;
  telHref: string;
};

const navLinks = [
  { href: "/recipes", key: "recipes" },
  { href: "/wholesale", key: "wholesale" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

export function Header({ logo, whatsappHref, telHref }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const rtl = locale === "ar";
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const count = useOrderCount();
  const reduce = useReducedMotion();
  const megaId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Close menus on navigation (state reset during render, no effect needed).
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setMegaOpen(false);
    setDrawerOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  const openMega = () => {
    clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120);
  };

  return (
    <header
      className={clsx(
        "sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "border-b border-gold/15 bg-[#0D0907]/75 shadow-header backdrop-blur-xl" : "border-b border-transparent bg-transparent",
      )}
      onMouseLeave={closeMegaSoon}
    >
      <div
        className={clsx(
          "container-page flex items-center gap-3 transition-[height] duration-300",
          scrolled ? "h-(--header-h-compact)" : "h-(--header-h)",
        )}
      >
        <button
          type="button"
          className="-ms-2 grid size-10 place-items-center rounded-pill text-ink hover:bg-muted lg:hidden"
          aria-label={t("common.openMenu")}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <MenuIcon />
        </button>

        <Link
          href="/"
          className={clsx(
            "flex shrink-0 items-center transition-transform duration-300",
            // the English script logo is lighter than the Arabic one, so it is drawn taller
            rtl ? "[&_img]:h-9 sm:[&_img]:h-10" : "[&_img]:h-12 sm:[&_img]:h-14",
            scrolled && "scale-90",
            rtl ? "origin-right" : "origin-left",
          )}
          aria-label={t("nav.home")}
        >
          {logo}
        </Link>

        <nav className="ms-6 hidden items-center gap-1 lg:flex" aria-label={t("nav.products")}>
          <button
            type="button"
            className={clsx(
              "flex h-10 items-center gap-1 rounded-pill px-4 font-medium transition-colors",
              megaOpen ? "bg-white/10 text-gold-soft" : "hover:bg-white/5",
            )}
            aria-expanded={megaOpen}
            aria-controls={megaId}
            onMouseEnter={openMega}
            onFocus={openMega}
            onClick={() => setMegaOpen((v) => !v)}
          >
            {t("nav.products")}
            <ChevronDownIcon className={clsx("size-4 transition-transform", megaOpen && "rotate-180")} />
          </button>
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onMouseEnter={closeMegaSoon}
              className={clsx(
                "flex h-10 items-center rounded-pill px-4 font-medium transition-colors hover:bg-muted",
                pathname.startsWith(l.href) && "text-primary",
              )}
            >
              {t(`nav.${l.key}`)}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            className="grid size-10 place-items-center rounded-pill hover:bg-muted"
            aria-label={t("common.search")}
            onClick={() => setSearchOpen(true)}
          >
            <SearchIcon className="size-5" />
          </button>
          <LanguageSwitch />
          <Link
            href="/order"
            className="relative grid size-10 place-items-center rounded-pill hover:bg-muted"
            aria-label={t("common.orderListCount", { count })}
          >
            <ListIcon className="size-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute -end-0.5 -top-0.5 grid min-w-5 place-items-center rounded-pill bg-secondary px-1 text-[0.7rem] leading-5 font-bold text-white"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener"
              className={buttonClass("outline", "sm", "ms-1 hidden border border-gold/50 text-ink hover:border-gold hover:bg-gold/10 hover:text-gold-soft md:inline-flex [&_svg]:text-whatsapp")}
            >
              <WhatsAppIcon className="size-4" />
              {t("common.whatsapp")}
            </a>
          )}
          {telHref && (
            <a href={telHref} className={buttonClass("primary", "sm", "hidden xl:inline-flex")}>
              <PhoneIcon className="size-4" />
              {t("common.call")}
            </a>
          )}
        </div>
      </div>

      <AnimatePresence>
        {megaOpen && (
          <motion.div
            id={megaId}
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full hidden border-t border-line bg-surface shadow-pop lg:block"
            onMouseEnter={openMega}
            onMouseLeave={closeMegaSoon}
          >
            <MegaMenuContent />
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} rtl={rtl} logo={logo} whatsappHref={whatsappHref} telHref={telHref} />
    </header>
  );
}

function MegaMenuContent() {
  const t = useTranslations();
  const { lines: productLines, tastes: tasteGroups } = useNavData();
  return (
    <div className="container-page grid grid-cols-12 gap-8 py-8">
      <div className="col-span-8">
        <p className="mb-4 text-sm font-semibold text-ink-muted">{t("nav.byLine")}</p>
        <ul className="grid grid-cols-2 gap-3">
          {productLines.map((line) => (
            <li key={line.slug}>
              <Link
                href={`/products/${line.slug}`}
                className="group flex items-center gap-4 rounded-card border border-line p-4 transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-card"
                style={{ ["--tile" as string]: line.color }}
              >
                <span className="size-12 shrink-0 rounded-md bg-(--tile) opacity-90 transition-transform group-hover:scale-110" aria-hidden />
                <span>
                  <span className="block font-bold">{line.name}</span>
                  <span className="block text-sm text-ink-muted">{line.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-4">
        <p className="mb-4 text-sm font-semibold text-ink-muted">{t("nav.byTaste")}</p>
        <ul className="flex flex-wrap gap-2">
          {tasteGroups.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/products?taste=${g.slug}`}
                className="inline-flex h-10 items-center rounded-pill bg-muted px-4 text-sm font-medium transition-colors hover:bg-primary hover:text-on-primary"
              >
                {g.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
          {t("nav.allProducts")}
          <ArrowIcon className="size-4 rtl:-scale-x-100" />
        </Link>
      </div>
    </div>
  );
}

function LanguageSwitch() {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const next = locale === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      onClick={() => router.replace(pathname, { locale: next, scroll: false })}
      className="grid h-10 min-w-10 place-items-center rounded-pill px-2 text-sm font-bold hover:bg-muted"
      lang={next}
      aria-label={t("language")}
      title={t("language")}
    >
      {t("languageShort")}
    </button>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("common");
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.form
            role="search"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            className="container-page mt-4 sm:mt-16"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const query = q.trim();
              router.push(query ? `/products?q=${encodeURIComponent(query)}` : "/products");
            }}
          >
            <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-pill bg-surface p-2 shadow-pop">
              <SearchIcon className="ms-3 size-5 shrink-0 text-ink-muted" />
              <input
                autoFocus
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("search")}
                className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted"
              />
              <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-pill hover:bg-muted" aria-label={t("close")}>
                <CloseIcon className="size-5" />
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileDrawer({
  open, onClose, rtl, logo, whatsappHref, telHref,
}: { open: boolean; onClose: () => void; rtl: boolean; logo: ReactNode; whatsappHref: string; telHref: string }) {
  const t = useTranslations();
  const { lines: productLines, tastes: tasteGroups } = useNavData();
  const [productsOpen, setProductsOpen] = useState(true);
  const offscreen = rtl ? "100%" : "-100%";
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t("common.openMenu")}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 start-0 z-50 flex w-[86vw] max-w-sm flex-col bg-surface shadow-pop lg:hidden"
          >
            <div className="flex h-(--header-h) items-center justify-between border-b border-line px-4 [&_img]:h-9">
              {logo}
              <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-pill hover:bg-muted" aria-label={t("common.close")}>
                <CloseIcon />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-4">
              <button
                type="button"
                className="flex w-full items-center justify-between py-3 text-lg font-bold"
                aria-expanded={productsOpen}
                onClick={() => setProductsOpen((v) => !v)}
              >
                {t("nav.products")}
                <ChevronDownIcon className={clsx("size-5 transition-transform", productsOpen && "rotate-180")} />
              </button>
              {productsOpen && (
                <div className="pb-3">
                  <ul className="grid grid-cols-2 gap-2">
                    {productLines.map((line) => (
                      <li key={line.slug}>
                        <Link
                          href={`/products/${line.slug}`}
                          className="flex items-center gap-2 rounded-md bg-muted p-3 text-sm font-semibold"
                        >
                          <span className="size-3 shrink-0 rounded-pill" style={{ background: line.color }} aria-hidden />
                          {line.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 mb-2 text-xs font-semibold text-ink-muted">{t("nav.byTaste")}</p>
                  <ul className="flex flex-wrap gap-2">
                    {tasteGroups.map((g) => (
                      <li key={g.slug}>
                        <Link href={`/products?taste=${g.slug}`} className="inline-flex h-9 items-center rounded-pill border border-line px-3 text-sm">
                          {g.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/products" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    {t("nav.allProducts")} <ArrowIcon className="size-4 rtl:-scale-x-100" />
                  </Link>
                </div>
              )}
              <ul className="border-t border-line pt-2">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-3 text-lg font-bold">
                      {t(`nav.${l.key}`)}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/faq" className="block py-3 text-lg font-bold">
                    {t("nav.faq")}
                  </Link>
                </li>
              </ul>
            </nav>
            {(whatsappHref || telHref) && (
              <div className="grid gap-2 border-t border-line p-4">
                {whatsappHref && (
                  <a href={whatsappHref} target="_blank" rel="noopener" className={buttonClass("whatsapp", "md", "w-full")}>
                    <WhatsAppIcon className="size-5" /> {t("common.orderWhatsApp")}
                  </a>
                )}
                {telHref && (
                  <a href={telHref} className={buttonClass("outline", "md", "w-full")}>
                    <PhoneIcon className="size-5" /> {t("common.callToOrder")}
                  </a>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * Tiny, safe Markdown renderer for admin-written content.
 * Everything is HTML-escaped first; only a small set of formatting is turned back into tags.
 * Supports: ## / ### headings, **bold**, *italic*, `code`, - / 1. lists, > quotes, [text](url), ![alt](image), | tables |, --- lines, paragraphs.
 */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type MarkdownOptions = {
  /** Adds the language to links inside the site, so "/recipes" opens "/ar/recipes". */
  locale?: string;
  /** Gives every ## heading an id ("s1", "s2"…) for a table of contents; see headings(). */
  anchors?: boolean;
};

function safeHref(url: string, locale?: string) {
  const u = url.trim();
  if (locale && /^\/(?!\/|(ar|en)(\/|$|\?|#)|uploads\/|api\/|products\/.*\.\w+$)/.test(u)) return `/${locale}${u === "/" ? "" : u}`;
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u) ? u : "#";
}

const IMAGE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+(?:&quot;|").*?(?:&quot;|"))?\)/g;

function inline(s: string, locale?: string) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(IMAGE, (_m, alt, src) => {
      const u = src.replace(/&amp;/g, "&");
      return /^(https?:\/\/|\/)/i.test(u) ? `<img src="${esc(u)}" alt="${alt}" loading="lazy" decoding="async">` : "";
    })
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text, href) => {
      const h = safeHref(href.replace(/&amp;/g, "&"), locale);
      const ext = /^https?:/i.test(h);
      return `<a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    });
}

/** The ## headings of a text, with the ids renderMarkdown gives them. */
export function headings(src: string) {
  return (src || "").split(/\r?\n/).flatMap((l) => /^##?\s+(.*)$/.exec(l.trimEnd())?.[1] ?? []).map((text, i) => ({ id: `s${i + 1}`, text: text.replace(/[*`]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") }));
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const isDivider = (row?: string) => !!row && /-/.test(row) && /^\s*\|?(\s*:?-+:?\s*\|)*\s*:?-+:?\s*\|?\s*$/.test(row) && row.includes("|");

export function renderMarkdown(src: string, { locale, anchors }: MarkdownOptions = {}): string {
  const lines = (src || "").replace(/\r\n/g, "\n").split("\n");
  const text = (s: string) => inline(s, locale);
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  let para: string[] = [];
  let sections = 0;
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(text).join("<br>")}</p>`);
    para = [];
  };
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    let m: RegExpMatchArray | null;
    if (!line.trim()) {
      flushPara();
      closeList();
    } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      flushPara();
      closeList();
      // The page already has its own h1.
      const level = Math.max(2, m[1].length);
      out.push(`<h${level}${anchors && level === 2 ? ` id="s${++sections}"` : ""}>${text(m[2])}</h${level}>`);
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flushPara();
      closeList();
      out.push("<hr>");
    } else if (line.includes("|") && isDivider(lines[i + 1])) {
      flushPara();
      closeList();
      const head = cells(line);
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i].includes("|"); i++) rows.push(cells(lines[i]));
      i--;
      out.push(`<div class="table-scroll"><table><thead><tr>${head.map((c) => `<th>${text(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${head.map((_, k) => `<td>${text(r[k] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if ((m = line.match(/^\s*[-*+]\s+(.*)$/))) {
      flushPara();
      if (list !== "ul") {
        closeList();
        out.push("<ul>");
        list = "ul";
      }
      out.push(`<li>${text(m[1])}</li>`);
    } else if ((m = line.match(/^\s*(\d+)[.)]\s+(.*)$/))) {
      flushPara();
      if (list !== "ol") {
        closeList();
        // Blank lines or a picture between the steps must not start the count again.
        out.push(m[1] === "1" ? "<ol>" : `<ol start="${Number(m[1])}">`);
        list = "ol";
      }
      out.push(`<li>${text(m[2])}</li>`);
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flushPara();
      closeList();
      out.push(`<blockquote>${text(m[1])}</blockquote>`);
    } else {
      closeList();
      para.push(line.trim());
    }
  }
  flushPara();
  closeList();
  return out.join("\n");
}

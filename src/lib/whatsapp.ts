/** Builds a wa.me link. `number` must be international digits only (e.g. 2010xxxxxxxx). */
export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telLink(phone: string) {
  const clean = phone.replace(/[^\d+]/g, "");
  return clean ? `tel:${clean}` : "";
}

/** Normalises an Egyptian mobile ("010…", "+2010…", Arabic digits) to international digits ("2010…"). */
export function toIntlEgypt(phone: string) {
  const d = phone.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, "");
  if (d.startsWith("20")) return d;
  if (d.startsWith("0")) return `2${d}`;
  return d;
}

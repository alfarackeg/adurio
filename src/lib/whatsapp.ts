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

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { orderList, type OrderItem } from "@/lib/order-list";
import { track } from "@/lib/track";
import { buttonClass, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { ListIcon } from "@/components/ui/icons";

/** Adds an item to the local order list and shows a short "Added" confirmation. */
export function AddToOrderButton({ item, variant = "primary", size = "sm", className, label, lux }: {
  item: Omit<OrderItem, "qty"> & { qty?: number }; variant?: ButtonVariant; size?: ButtonSize; className?: string; label?: string; lux?: boolean;
}) {
  const t = useTranslations("common");
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      className={lux ? `lux-btn justify-center whitespace-nowrap max-sm:px-5 ${className ?? ""}` : buttonClass(variant, size, className)}
      onClick={() => {
        orderList.add({ ...item, qty: item.qty ?? 1 });
        track("add_to_order", { productId: item.productId });
        setAdded(true);
        setTimeout(() => setAdded(false), 1600);
      }}
      aria-live="polite"
    >
      <ListIcon className="size-4" />
      {added ? t("added") : (label ?? t("addToOrder"))}
    </button>
  );
}

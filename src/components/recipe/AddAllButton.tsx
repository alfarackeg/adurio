"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { orderList, type OrderItem } from "@/lib/order-list";
import { track } from "@/lib/track";
import { buttonClass } from "@/components/ui/Button";
import { ListIcon } from "@/components/ui/icons";

export function AddAllButton({ items }: { items: Omit<OrderItem, "qty">[] }) {
  const t = useTranslations("recipes");
  const [done, setDone] = useState(false);
  if (!items.length) return null;
  return (
    <button
      type="button"
      className={buttonClass("primary", "lg", "w-full sm:w-auto")}
      onClick={() => {
        // Adds one of each product (increases the quantity if it is already in the list).
        for (const it of items) {
          orderList.add({ ...it, qty: 1 });
          track("add_to_order", { productId: it.productId });
        }
        setDone(true);
      }}
    >
      <ListIcon className="size-5" />{done ? t("addedAll") : t("addAll")}
    </button>
  );
}

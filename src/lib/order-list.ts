"use client";

import { useSyncExternalStore } from "react";

/**
 * Client-side order list (the cart replacement), persisted in localStorage.
 * Kept framework-free so a real checkout can reuse the same items later.
 */
export type OrderItem = {
  productId: string;
  variantId?: string;
  slug: string;
  line: string;
  name: { ar: string; en: string };
  size?: { ar: string; en: string };
  price?: number | null;
  image?: string;
  qty: number;
};

const KEY = "adurio-order-list-v1";
const listeners = new Set<() => void>();
let cache: OrderItem[] | null = null;
const EMPTY: OrderItem[] = [];

function read(): OrderItem[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as OrderItem[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: OrderItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked — keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const sameItem = (a: OrderItem, b: Pick<OrderItem, "productId" | "variantId">) =>
  a.productId === b.productId && (a.variantId ?? "") === (b.variantId ?? "");

export const orderList = {
  add(item: OrderItem) {
    const items = read();
    const existing = items.find((i) => sameItem(i, item));
    write(existing ? items.map((i) => (sameItem(i, item) ? { ...i, qty: i.qty + item.qty } : i)) : [...items, item]);
  },
  setQty(key: Pick<OrderItem, "productId" | "variantId">, qty: number) {
    write(qty <= 0 ? read().filter((i) => !sameItem(i, key)) : read().map((i) => (sameItem(i, key) ? { ...i, qty } : i)));
  },
  remove(key: Pick<OrderItem, "productId" | "variantId">) {
    write(read().filter((i) => !sameItem(i, key)));
  },
  clear() {
    write([]);
  },
};

/** The visitor's last sent order and details, kept on their own device only, so the next order takes a moment. */
const LAST = "adurio-last-order-v1";
export type LastOrder = { items: OrderItem[]; details: Record<string, string> };

export function saveLastOrder(last: LastOrder) {
  try {
    window.localStorage.setItem(LAST, JSON.stringify(last));
  } catch {
    /* storage full or blocked */
  }
}

/** Browser only. */
export function lastOrder(): LastOrder | null {
  try {
    const last = JSON.parse(window.localStorage.getItem(LAST) ?? "null") as LastOrder | null;
    return last && Array.isArray(last.items) && last.items.length ? last : null;
  } catch {
    return null;
  }
}

export function forgetLastOrder() {
  try {
    window.localStorage.removeItem(LAST);
  } catch {
    /* blocked */
  }
}

export function useOrderList(): OrderItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useOrderCount(): number {
  return useOrderList().reduce((n, i) => n + i.qty, 0);
}

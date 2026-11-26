"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { findProductAndVariantBySku } from "@/lib/catalogue";

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  productType: "single_product" | "gift_kit";
  sku: string;
  variantLabel: string;
  unitPricePaise: number;
  image: string;
  quantity: number;
}

interface StoredCartItem {
  productId: string;
  sku: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  isDrawerOpen: boolean;
  totalItems: number;
  subtotalPaise: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (params: {
    productId: string;
    sku: string;
    quantity?: number;
    openCart?: boolean;
  }) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  updateVariant: (oldSku: string, newSku: string) => void;
  removeItem: (sku: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "tge_cart_v1";
const SERVER_ITEMS_SNAPSHOT: CartItem[] = [];

const CartContext = createContext<CartContextValue | null>(null);

let cachedRawStorage: string | null | undefined = undefined;
let cachedParsedItems: CartItem[] = [];
let drawerOpenState = false;
const listeners = new Set<() => void>();

function emitStoreChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  const onStorage = (ev: StorageEvent) => {
    if (ev.key === STORAGE_KEY) {
      cachedRawStorage = undefined;
      emitStoreChange();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function hydrateItemsFromString(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as StoredCartItem[];
    if (!Array.isArray(parsed)) return [];
    const hydrated: CartItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry.sku !== "string" || typeof entry.quantity !== "number") {
        continue;
      }
      const match = findProductAndVariantBySku(entry.sku);
      if (!match) continue;
      const qty = Math.max(1, Math.min(25, Math.round(entry.quantity)));
      hydrated.push({
        productId: match.product.id,
        productSlug: match.product.slug,
        productName: match.product.name,
        productType: match.product.productType,
        sku: match.variant.sku,
        variantLabel: match.variant.label,
        unitPricePaise: match.product.pricePaise,
        image: match.variant.image ?? match.product.images[0]?.src ?? "",
        quantity: qty,
      });
    }
    return hydrated;
  } catch {
    return [];
  }
}

function getItemsSnapshot(): CartItem[] {
  if (typeof window === "undefined") return SERVER_ITEMS_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRawStorage) {
      cachedRawStorage = raw;
      cachedParsedItems = hydrateItemsFromString(raw);
    }
    return cachedParsedItems;
  } catch {
    return cachedParsedItems;
  }
}

function getServerItemsSnapshot(): CartItem[] {
  return SERVER_ITEMS_SNAPSHOT;
}

function writeItemsToStorage(nextItems: CartItem[]) {
  cachedParsedItems = nextItems;
  if (typeof window !== "undefined") {
    try {
      const compact: StoredCartItem[] = nextItems.map((item) => ({
        productId: item.productId,
        sku: item.sku,
        quantity: item.quantity,
      }));
      const serialized = JSON.stringify(compact);
      cachedRawStorage = serialized;
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore quota issues
    }
  }
  emitStoreChange();
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeStore,
    getItemsSnapshot,
    getServerItemsSnapshot
  );

  const isHydrated = useSyncExternalStore(
    subscribeStore,
    () => true,
    () => false
  );

  const isDrawerOpen = useSyncExternalStore(
    subscribeStore,
    () => drawerOpenState,
    () => false
  );

  const openDrawer = useCallback(() => {
    drawerOpenState = true;
    emitStoreChange();
  }, []);

  const closeDrawer = useCallback(() => {
    drawerOpenState = false;
    emitStoreChange();
  }, []);

  const addItem = useCallback(
    (params: { productId: string; sku: string; quantity?: number; openCart?: boolean }) => {
      const match = findProductAndVariantBySku(params.sku);
      if (!match) return;
      const qtyToAdd = Math.max(1, Math.min(25, Math.round(params.quantity ?? 1)));
      const prev = getItemsSnapshot();
      const existingIndex = prev.findIndex((i) => i.sku === match.variant.sku);

      const next =
        existingIndex >= 0
          ? prev.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: Math.min(25, item.quantity + qtyToAdd) }
                : item
            )
          : [
              ...prev,
              {
                productId: match.product.id,
                productSlug: match.product.slug,
                productName: match.product.name,
                productType: match.product.productType,
                sku: match.variant.sku,
                variantLabel: match.variant.label,
                unitPricePaise: match.product.pricePaise,
                image: match.variant.image ?? match.product.images[0]?.src ?? "",
                quantity: qtyToAdd,
              },
            ];

      if (params.openCart !== false) {
        drawerOpenState = true;
      }
      writeItemsToStorage(next);
    },
    []
  );

  const updateQuantity = useCallback((sku: string, quantity: number) => {
    const prev = getItemsSnapshot();
    if (quantity <= 0) {
      writeItemsToStorage(prev.filter((item) => item.sku !== sku));
      return;
    }
    const clamped = Math.min(25, Math.max(1, Math.round(quantity)));
    writeItemsToStorage(
      prev.map((item) => (item.sku === sku ? { ...item, quantity: clamped } : item))
    );
  }, []);

  const updateVariant = useCallback((oldSku: string, newSku: string) => {
    if (oldSku === newSku) return;
    const match = findProductAndVariantBySku(newSku);
    if (!match) return;

    const prev = getItemsSnapshot();
    const oldItem = prev.find((i) => i.sku === oldSku);
    if (!oldItem) return;
    const existingNew = prev.find((i) => i.sku === newSku);

    const next = existingNew
      ? prev
          .filter((i) => i.sku !== oldSku)
          .map((i) =>
            i.sku === newSku
              ? { ...i, quantity: Math.min(25, i.quantity + oldItem.quantity) }
              : i
          )
      : prev.map((item) =>
          item.sku === oldSku
            ? {
                ...item,
                sku: match.variant.sku,
                variantLabel: match.variant.label,
                image: match.variant.image ?? match.product.images[0]?.src ?? item.image,
              }
            : item
        );

    writeItemsToStorage(next);
  }, []);

  const removeItem = useCallback((sku: string) => {
    const prev = getItemsSnapshot();
    writeItemsToStorage(prev.filter((item) => item.sku !== sku));
  }, []);

  const clearCart = useCallback(() => {
    writeItemsToStorage([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalPaise = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPricePaise * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      isDrawerOpen,
      totalItems,
      subtotalPaise,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      updateVariant,
      removeItem,
      clearCart,
    }),
    [
      items,
      isHydrated,
      isDrawerOpen,
      totalItems,
      subtotalPaise,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      updateVariant,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export const DELIVERY_STORE_ID = "P60";

export type DeliveryMenuSnapshot<T> = {
  products: T[];
  importedAt: string;
};

type Memory = typeof globalThis & { __p60DeliveryLastGood?: DeliveryMenuSnapshot<DeliveryCatalogProduct> };

export type DeliveryCatalogProduct = {
  publicProductId: string;
  name: string;
  tier: string;
  images: unknown[];
  priceOptions: unknown[];
};

const memory = globalThis as Memory;

/** Last live menu in this process. A failed read uses this before the shipped snapshot. */
export function readDeliveryLastGood(): DeliveryMenuSnapshot<DeliveryCatalogProduct> | null {
  const saved = memory.__p60DeliveryLastGood;
  return saved && saved.products.length > 0 ? saved : null;
}

export function writeDeliveryLastGood(saved: DeliveryMenuSnapshot<DeliveryCatalogProduct> | null) {
  if (saved && saved.products.length > 0) memory.__p60DeliveryLastGood = saved;
}

function isPricedProduct(entry: unknown): entry is DeliveryCatalogProduct {
  if (!entry || typeof entry !== "object") return false;
  const product = entry as Record<string, unknown>;
  return typeof product.publicProductId === "string"
    && product.publicProductId.length > 0
    && typeof product.name === "string"
    && product.name.trim().length > 0
    && typeof product.tier === "string"
    && product.tier.length > 0
    && Array.isArray(product.images)
    && Array.isArray(product.priceOptions)
    && product.priceOptions.length > 0;
}

/** Priced rows for this menu. A short catalog is still a menu. */
export function validDeliveryProducts(raw: unknown): DeliveryCatalogProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isPricedProduct);
}

function fallback<T extends DeliveryCatalogProduct>(
  saved: DeliveryMenuSnapshot<T> | null,
  snapshot: DeliveryMenuSnapshot<T>,
): { menu: DeliveryMenuSnapshot<T>; saved: DeliveryMenuSnapshot<T> } {
  if (saved && saved.products.length > 0) return { menu: saved, saved };
  return { menu: snapshot, saved: snapshot };
}

/**
 * A non-empty priced catalog for this store is the menu.
 * A 50-product floor rejected the live 49-product catalog.
 * Version and import time are not store signals.
 * A bad read keeps the last good menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog<T extends DeliveryCatalogProduct>(input: {
  status: number;
  data: Record<string, unknown> | null;
  storeId?: string;
  saved: DeliveryMenuSnapshot<T> | null;
  snapshot: DeliveryMenuSnapshot<T>;
}): { menu: DeliveryMenuSnapshot<T>; saved: DeliveryMenuSnapshot<T> } {
  const storeId = input.storeId ?? DELIVERY_STORE_ID;
  const saved = input.saved && input.saved.products.length > 0 ? input.saved : null;
  const data = input.data;
  if (!data) return fallback(saved, input.snapshot);
  if (data.code === "STORE_NOT_FOUND") return fallback(saved, input.snapshot);
  if (input.status < 200 || input.status >= 300 || data.ok === false) return fallback(saved, input.snapshot);
  if (data.storeId !== storeId) return fallback(saved, input.snapshot);
  const products = validDeliveryProducts(data.products) as T[];
  if (products.length === 0) return fallback(saved, input.snapshot);
  const menu: DeliveryMenuSnapshot<T> = { products, importedAt: String(data.importedAt || "") };
  return { menu, saved: menu };
}

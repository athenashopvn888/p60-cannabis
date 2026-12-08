import assert from "node:assert/strict";
import test from "node:test";
import { resolveDeliveryCatalog, type DeliveryCatalogProduct, type DeliveryMenuSnapshot } from "../app/delivery/deliveryCatalog.ts";

const STORE = "P60";

function product(id: string): DeliveryCatalogProduct {
  return {
    publicProductId: id,
    name: `Flower ${id}`,
    tier: "Exotics",
    images: [`/delivery-products/${id}.webp`],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const snapshot: DeliveryMenuSnapshot<DeliveryCatalogProduct> = {
  products: [product("shipped")],
  importedAt: "",
};

function decide(status: number, data: Record<string, unknown> | null, saved: DeliveryMenuSnapshot<DeliveryCatalogProduct> | null = null) {
  return resolveDeliveryCatalog({ status, data, storeId: STORE, saved, snapshot });
}

test("a 49-product catalog is the live menu", () => {
  const decided = decide(200, catalog(49));
  assert.equal(decided.menu.products.length, 49);
  assert.equal(decided.menu.importedAt, "2026-11-25T00:00:13.239Z");
  assert.equal(decided.saved.products.length, 49);
  assert.equal(decided.menu.products[0]?.publicProductId, "1");
});

test("a failed fetch serves the last good menu, otherwise the shipped snapshot", () => {
  const live = decide(200, catalog(49));
  const failed = decide(500, { ok: false, storeId: STORE }, live.saved);
  assert.equal(failed.menu.products.length, 49);
  assert.equal(failed.menu.products[0]?.publicProductId, "1");
  assert.equal(failed.saved, live.saved);

  const cold = decide(0, null, null);
  assert.equal(cold.menu.products.length, 1);
  assert.equal(cold.menu.products[0]?.publicProductId, "shipped");
  assert.equal(cold.saved.products[0]?.publicProductId, "shipped");
});

test("another store catalog is not shown", () => {
  const live = decide(200, catalog(49));
  const other = decide(200, { ok: true, storeId: "ZZZ99", products: [product("other-store")] }, live.saved);
  assert.equal(other.menu.products.length, 49);
  assert.equal(other.menu.products.some((item) => item.publicProductId === "other-store"), false);

  const cold = decide(200, { ok: true, storeId: "ZZZ99", products: [product("other-store")] }, null);
  assert.equal(cold.menu.products[0]?.publicProductId, "shipped");
});

test("an empty or unpriced payload falls back", () => {
  const live = decide(200, catalog(4));
  const empty = decide(200, { ok: true, storeId: STORE, products: [] }, live.saved);
  assert.equal(empty.menu.products.length, 4);
  const unpriced = decide(200, {
    ok: true,
    storeId: STORE,
    products: [{ publicProductId: "x", name: "No price", tier: "Budget", images: [], priceOptions: [] }],
  }, null);
  assert.equal(unpriced.menu.products[0]?.publicProductId, "shipped");
});

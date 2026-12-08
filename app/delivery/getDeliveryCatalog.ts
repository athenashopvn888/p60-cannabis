import menu from "./delivery-menu.json";
import {
  DELIVERY_STORE_ID,
  readDeliveryLastGood,
  resolveDeliveryCatalog,
  writeDeliveryLastGood,
  type DeliveryCatalogProduct,
  type DeliveryMenuSnapshot,
} from "./deliveryCatalog";

const CATALOG_URL = `https://milestone-1-demo.vercel.app/api/catalog?store=${DELIVERY_STORE_ID}`;

function shippedSnapshot(): DeliveryMenuSnapshot<DeliveryCatalogProduct> {
  return { products: menu.products as DeliveryCatalogProduct[], importedAt: "" };
}

/** Server read of this store's catalog. Never throws; a bad read keeps the last good menu or the shipped snapshot. */
export async function getDeliveryCatalog(): Promise<DeliveryMenuSnapshot<DeliveryCatalogProduct>> {
  let status = 0;
  let data: Record<string, unknown> | null = null;
  try {
    const response = await fetch(CATALOG_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(15000),
    });
    status = response.status;
    try {
      data = JSON.parse(await response.text()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  } catch {
    status = 0;
    data = null;
  }
  const decided = resolveDeliveryCatalog({
    status,
    data,
    storeId: DELIVERY_STORE_ID,
    saved: readDeliveryLastGood(),
    snapshot: shippedSnapshot(),
  });
  writeDeliveryLastGood(decided.saved);
  return decided.menu;
}

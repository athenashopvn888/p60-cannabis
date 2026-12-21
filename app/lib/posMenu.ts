// Only this store's public, saleable POS menu can supply rows or prices.
// The retail catalog below supplies presentation fields only, keyed by SKU and name.
const endpoint = "https://p60-shift.vercel.app/api/v2/menu";
const storeName = "P60 Cannabis";
const storeCode = "PNY01";
const tiers = new Set(["EXOTIC", "PREMIUM", "AAA+", "AA", "BUDGET"]);

type Art = { sku: string; name: string; slug?: string; type?: string; image?: string };
type Price = { regular: number; sale: null } | null;
type Base = { sku: string; name: string; slug: string; type: string; image: string; thc: string };
type Flower = Base & {
  tier: string; isSale: boolean; isHot: boolean;
  price3g: Price; price5g: Price; price14g: Price; price28g: Price;
};
type Item = Base & { category: string; price: string; mg: string; promoImage: null };
type Row = { sku: string; name: string; category: string; sizeLabel: string; priceCents: number;
  imageUrl?: string | null; thcLabel?: string | null };

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Verified SETB art only. A reassigned SKU or a different pack name must not inherit the photo.
const setbPhotos: Readonly<Record<string, string>> = {
  "flower:316:pink-kush": "/menu-photos/316-85559885.webp",
  "flower:317:amnesia-mac": "/menu-photos/317-ecc6263d.webp",
  "flower:318:pink-death-bubba": "/menu-photos/318-acd054b8.webp",
  "flower:321:blue-dream": "/menu-photos/321-109048f6.webp",
  "flower:336:super-mario": "/menu-photos/336-08e0bfe2.webp",
  "flower:366:pink-escobar": "/menu-photos/366-b4b1a2e3.webp",
  "flower:403:pink-diesel": "/menu-photos/403-932ddac0.webp",
  "flower:404:reaper-death-pink": "/menu-photos/404-10d46b90.webp",
  "flower:418:strawberry-coughs": "/menu-photos/418-27029518.webp",
  "flower:428:pink-skywalker": "/menu-photos/428-270c48f3.webp",
  "flower:430:platinum-rockstar": "/menu-photos/430-d6d0ce7b.webp",
  "flower:438:fcking-increadible": "/menu-photos/438-30260d1c.webp",
  "flower:474:pink-death-star": "/menu-photos/474-1f892df6.webp",
  "flower:508:pink-star": "/menu-photos/508-d69fd1ee.webp",
  "flower:509:jedi-pink": "/menu-photos/509-d8926263.webp",
  "flower:517:pink-rocket-pocket-exotic": "/menu-photos/517-cc75dae2.webp",
  "flower:521:ghost-train-haze": "/menu-photos/521-47a6f60d.webp",
  "item:921:mars-rockets-double-infused-prerolls": "/menu-photos/921-cef2fd3b.webp",
  "item:1019:time-full": "/menu-photos/1019-7838dd88.webp",
  "item:1025:single-pack-cigarettes": "/menu-photos/1025-c59441da.png",
  "item:1027:marlboro-lights-gold": "/menu-photos/1027-3038dc58.webp",
  "item:1064:elf-bar-ice-king-5-30k-puffs-many-flavors-nvape": "/menu-photos/1064-feba2800.webp",
};

function photo(url?: string | null) {
  return typeof url === "string" && /^https:\/\/(?:pub-eb3e1fe18a43477eabc885cfb791d97c\.r2\.dev\/products|ldt9xshmnjazbavl\.public\.blob\.vercel-storage\.com)\//.test(url) ? url : "";
}

export function mapMenu(payload: { storeName: string; items: Row[] }, art: Art[] = []) {
  if (payload?.storeName !== storeName || !Array.isArray(payload.items)) throw Error("Invalid store menu");
  const flowers = new Map<string, Flower>();
  const items: Item[] = [];
  const seen = new Set<string>();
  const paths = new Set<string>();
  for (const row of payload.items) {
    if (typeof row?.sku !== "string" || !/^\d+(?:-\d+g)?$/.test(row.sku) || seen.has(row.sku)
      || !row.name?.trim() || !row.category?.trim() || !Number.isSafeInteger(row.priceCents) || row.priceCents <= 0)
      throw Error("Invalid POS row");
    seen.add(row.sku);
    const category = row.category.toUpperCase();
    const flower = tiers.has(category);
    const sku = row.sku.split("-")[0];
    const name = (flower ? row.name.replace(/\s+\d+\s*g$/i, "") : row.name).trim();
    const old = art.find(a => String(a.sku) === sku && slug(a.name) === slug(name));
    const path = old?.slug || slug(name) || sku;
    const base: Base = {
      sku, name, slug: paths.has(path) ? path + "-" + sku : path,
      type: old?.type || "", thc: typeof row.thcLabel === "string" ? row.thcLabel : "",
      image: photo(row.imageUrl) || photo(old?.image)
        || setbPhotos[[(flower ? "flower" : "item"), sku, slug(name)].join(":")] || "/menu-product.svg",
    };
    const amount = row.priceCents / 100;
    if (!flower) {
      if (sku !== row.sku) throw Error("Unrecognized pack");
      items.push({ ...base, category: category === "ACCESSORIES" ? "ADD ONS" : category,
        mg: "", promoImage: null, price: "$" + (row.priceCents % 100 ? amount.toFixed(2) : amount) });
      paths.add(base.slug);
      continue;
    }

    // Legacy price5g is the second pack slot. The top three tiers sell 6g.
    const size = row.sizeLabel;
    if (!row.sku.includes("-") || !["3g", "5g", "6g", "14g", "28g"].includes(size)
      || (size === "5g" && category !== "AA")
      || (size === "6g" && !["AAA+", "PREMIUM", "EXOTIC"].includes(category))) throw Error("Invalid pack");
    const key = ("price" + (size === "6g" ? "5g" : size)) as "price3g" | "price5g" | "price14g" | "price28g";
    const product: Flower = flowers.get(sku) || { ...base, tier: category, isHot: false, isSale: false,
      price3g: null, price5g: null, price14g: null, price28g: null };
    if (product[key] || product.tier !== category) throw Error("Conflicting pack");
    product[key] = { regular: amount, sale: null };
    flowers.set(sku, product);
    paths.add(product.slug);
  }
  return { flowers: [...flowers.values()], items };
}

type Snapshot = ReturnType<typeof mapMenu> & { stockDate: string; source: string; mode: "onhand" | "none" };

export function createReader(art: Art[], request = fetch, now = Date.now) {
  let last: Snapshot | undefined;
  let pending: Promise<Snapshot> | undefined;
  let retryAt = 0;
  function fallback(): Snapshot {
    if (last && now() - Date.parse(last.stockDate) < 180_000) return { ...last, source: "last-good" };
    return { flowers: [], items: [], source: "unavailable", stockDate: "", mode: "none" };
  }
  async function refresh(): Promise<Snapshot> {
    try {
      const res = await request(endpoint, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6500) });
      if (!res.ok) throw Error("Unavailable");
      const data = mapMenu(await res.json(), art);
      last = { ...data, source: "full-pos", mode: "onhand", stockDate: new Date(now()).toISOString() };
      return last;
    } catch {
      retryAt = now() + 5000;
      return fallback();
    } finally {
      pending = undefined;
    }
  }
  return async () => {
    if (last && now() - Date.parse(last.stockDate) < 15_000) return last;
    if (retryAt > now()) return fallback();
    return pending ??= refresh();
  };
}

export function tvPayload(dataset: Snapshot, type?: string | null) {
  const headers: Record<string, string> = {
    "Cache-Control": "no-store", "x-tv-data-store": storeCode,
    "x-tv-data-source": dataset.source, "x-tv-data-as-of": dataset.stockDate,
    "x-tv-data-stale": dataset.source === "full-pos" ? "0" : "1",
    "x-tv-data-flower-count": String(dataset.flowers.length),
    "x-tv-data-item-count": String(dataset.items.length),
  };
  return { headers, dataset, body: type === "items" ? dataset.items : dataset.flowers };
}

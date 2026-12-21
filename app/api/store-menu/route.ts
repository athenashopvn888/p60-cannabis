import { readLiveMenuPayload } from "../../lib/fullPos";
import { getCigaretteSnapshot, reconcileSurfaceItems, toPublicCigaretteState } from "../../lib/cigaretteFeed";
import { lockedStore } from "../../lib/pny-pos/singleStore";

export const dynamic = "force-dynamic";

// Storefront display only. Keep ticket creation and the separate locked tills on their own endpoints.
export async function GET() {
  const lock = lockedStore();
  if (lock && lock.code !== "PNY01") return new Response(null, { status: 404 });
  const [menu, decision] = await Promise.all([readLiveMenuPayload(), getCigaretteSnapshot()]);
  const items = reconcileSurfaceItems(menu.items, [], toPublicCigaretteState(decision).web).map(item => ({
    sku: item.sku, name: item.name, category: item.category, price_cents: Math.round(Number(item.price.slice(1)) * 100),
    image_url: item.image, availability: "available", thc: item.thc,
  }));
  const packs = menu.flowers.flatMap(f => (["3g", "5g", "14g", "28g"] as const).flatMap(size => {
    const price = f[`price${size}`];
    if (!price) return [];
    return [{ sku: f.sku + "-" + size, name: f.name, category: f.tier,
      price_cents: Math.round(price.regular * 100), image_url: f.image, availability: "available",
      flower_type: f.type, thc: f.thc }];
  }));
  return Response.json({ ordering: false, items: [...packs, ...items] }, { headers: { "Cache-Control": "no-store" } });
}

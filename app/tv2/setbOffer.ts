export type BoardItem = { sku: string; name: string; price?: string; image?: string; category?: string };

// SETB ITEMS_LIVE TV2_Offer_Code = CIG_2_FOR_5. Use the active POS pack
// keys for the two combined BB rows. Never infer an offer from price alone.
const packs = new Set([
  "1000", "1002", "1005", "1006", "1008", "1009", "1010", "1011", "1012",
  "1013", "1014", "1015", "1016", "1017", "1018", "1019", "1020",
]);

function amount(item: BoardItem) {
  return Number(String(item.price ?? "").trim().replace(/^\$/, ""));
}

export function mixMatch(item: BoardItem) {
  return item.category?.toUpperCase() === "CIGARETTES" && packs.has(item.sku) && amount(item) === 2.5;
}

export function posterIndex(items: BoardItem[], elapsed: number) {
  const time = elapsed - 2500;
  if (time < 0 || time % 30000 >= 10000) return -1;
  const mix = items.some(mixMatch);
  const premium = ["1026", "1027"].every(sku =>
    items.some(item => item.sku === sku && amount(item) === 10));
  if (mix && premium) return Math.floor(time / 30000) % 2;
  return mix ? 0 : premium ? 1 : -1;
}

export function visibleRows(items: BoardItem[], elapsed: number) {
  const count = Math.min(items.length, 10);
  if (!count) return [];
  const tick = Math.floor(elapsed / 7500);
  const top = items.length > count ? Math.floor(tick / count) % items.length : 0;
  return Array.from({length: count}, (_, i) => ({
    item: items[(top + i) % items.length], selected: i === tick % count,
  }));
}

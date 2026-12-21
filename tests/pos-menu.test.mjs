import test from "node:test";
import assert from "node:assert/strict";
import { createReader, mapMenu } from "../app/lib/posMenu.ts";

const pack = { sku: "501-5g", name: "Sample 5g", category: "EXOTIC", sizeLabel: "6g", priceCents: 4321 };
const item = { sku: "701", name: "Example", category: "Accessories", sizeLabel: "each", priceCents: 175 };
const menu = { storeName: "P60 Cannabis", items: [pack, item] };

test("only saleable sizes and exact POS cents, including legacy 6g", () => {
  const { flowers, items } = mapMenu(menu);
  assert.equal(flowers[0].price5g.regular, 43.21);
  assert.equal(flowers[0].price3g, null);
  assert.equal(items[0].price, "$1.75");
  assert.equal(items[0].category, "ADD ONS");
  assert.throws(() => mapMenu({ ...menu, storeName: "Another shop" }));
  assert.throws(() => mapMenu({ ...menu, items: [pack, pack] }));
  assert.throws(() => mapMenu({ ...menu, items: [{ ...item, priceCents: 0 }] }));
});

test("deduplicate, expire, accept sellout, recover without static inventory", async () => {
  let time = 0, calls = 0, data = menu;
  const read = createReader([], async () => { calls++; return Response.json(data); }, () => time);
  await Promise.all([read(), read()]);
  assert.equal(calls, 1);
  data = {};
  time = 20_000;
  assert.equal((await read()).source, "last-good");
  time = 181_000;
  assert.equal((await read()).items.length, 0);
  data = { ...menu, items: [] };
  time += 20_000;
  assert.equal((await read()).source, "full-pos");
  assert.equal((await read()).flowers.length, 0);
  data = menu;
  time += 20_000;
  assert.equal((await read()).items.length, 1);
});

test("SETB photos fill only verified identities without replacing a POS photo", () => {
  const product = { ...pack, sku: "316-5g", name: "Pink Kush 6g", category: "AAA+" };
  const image = (overrides) => mapMenu({ ...menu, items: [{ ...product, ...overrides }] }).flowers[0].image;
  assert.match(image({}), /^\/menu-photos\/316-[a-f0-9]+\.webp$/);
  assert.equal(image({ name: "Different strain 6g" }), "/menu-product.svg");
  assert.equal(image({ sku: "999-5g" }), "/menu-product.svg");
  const latest = "https://pub-eb3e1fe18a43477eabc885cfb791d97c.r2.dev/products/updated.webp";
  assert.equal(image({ imageUrl: latest }), latest);
  const mars = { ...item, sku: "921", name: "Mars Rockets - Double Infused Prerolls" };
  assert.match(mapMenu({ ...menu, items: [mars] }).items[0].image, /^\/menu-photos\/921-/);
});

import { createReader, tvPayload } from "./posMenu";
import art from "./posPresentation.json";
import { getCigaretteDataset as readControls } from "./tvStock";

const read = createReader(art);
type Options = { type?: string | null; staticFlowers?: unknown[]; staticItems?: unknown[] };

export async function getTvData(options: Options) {
  return tvPayload(await read(), options.type);
}

export const readLiveMenuPayload = read;

// Keep the store's existing schedule and wording, never its historical inventory.
export async function getCigaretteDataset(options: Options = {}) {
  const [control, menu] = await Promise.all([readControls(options as Parameters<typeof readControls>[0]), read()]);
  return { source: control.source, cig: control.cig, items: menu.items };
}

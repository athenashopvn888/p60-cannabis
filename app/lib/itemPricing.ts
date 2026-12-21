export interface ItemPriceDisplay {
  display: string;
  isMultiple: boolean;
  values: string[];
}

const MULTI_PRICE_PATTERN = /^\s*\$?\d+(?:\.\d{1,2})?\s*(?:\/\s*\$?\d+(?:\.\d{1,2})?\s*)+$/;

function formatMoney(value: string) {
  const clean = value.trim().replace(/^\$/, "");
  return clean ? "$" + clean : "";
}

export function getItemPriceDisplay(rawPrice: string | null | undefined, _sku?: string | null): ItemPriceDisplay {
  const raw = String(rawPrice ?? "").trim();
  const resolved = raw;
  if (!resolved) return { display: "", isMultiple: false, values: [] };

  if (MULTI_PRICE_PATTERN.test(resolved)) {
    const values = resolved.split("/").map(formatMoney).filter(Boolean);
    return {
      display: values.join(" / "),
      isMultiple: values.length > 1,
      values,
    };
  }

  return {
    display: resolved.startsWith("$") ? resolved : "$" + resolved,
    isMultiple: false,
    values: [resolved.startsWith("$") ? resolved : "$" + resolved],
  };
}

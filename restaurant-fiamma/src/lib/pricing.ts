import { getDish, optionLabels, unitPrice, type Dish } from "./menu";
import { deliveryZones, ordering, promoCodes } from "./site";

/* Used by the browser to show totals and by the server to charge them. */

export type BagLine = { key: string; dishId: string; optionIds: string[]; qty: number; note?: string };

export const MAX_QTY = 20;

export type ResolvedLine = BagLine & { dish: Dish; unit: number; lineTotal: number; optionText: string[] };

export function resolveLines(lines: BagLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const dish = getDish(l.dishId);
    if (!dish) return [];
    const unit = unitPrice(dish, l.optionIds);
    return [{ ...l, dish, unit, lineTotal: unit * l.qty, optionText: optionLabels(dish, l.optionIds) }];
  });
}

export type Fulfilment = "pickup" | "delivery";

export function bagTotals(
  lines: BagLine[],
  promoCode: string | null,
  opts: { fulfilment?: Fulfilment; zoneId?: string; tipPercent?: number } = {},
) {
  const resolved = resolveLines(lines);
  const subtotal = resolved.reduce((sum, l) => sum + l.lineTotal, 0);
  const count = resolved.reduce((sum, l) => sum + l.qty, 0);
  const promo = promoCodes.find((p) => p.code === promoCode) ?? null;
  const promoValid = promo && (!promo.min || subtotal >= promo.min);

  let discount = 0;
  if (promoValid && promo.kind === "percent") discount = Math.round(subtotal * promo.value) / 100;
  if (promoValid && promo.kind === "fixed") discount = Math.min(promo.value, subtotal);

  const zone = deliveryZones.find((z) => z.id === opts.zoneId);
  let delivery = opts.fulfilment === "delivery" ? (zone?.fee ?? deliveryZones[0].fee) : 0;
  if (promoValid && promo.kind === "delivery") delivery = 0;

  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * ordering.taxRate * 100) / 100;
  const tip = Math.round(taxable * (opts.tipPercent ?? 0)) / 100;
  const total = Math.round((taxable + tax + delivery + tip) * 100) / 100;

  return { resolved, subtotal, count, discount, delivery, tax, tip, total, promo: promoValid ? promo : null };
}

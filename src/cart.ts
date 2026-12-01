import type { CartLine } from "./types";

/** The shop charges 21% tax (VAT) on the subtotal. */
export const TAX_RATE = 0.21;

/** Round to whole cents, the way a price is shown. */
export function toCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function subtotal(lines: CartLine[]): number {
  return toCents(lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0));
}

export function totalPrice(lines: CartLine[]): number {
  const sub = subtotal(lines);
  return toCents(sub + toCents(sub * TAX_RATE));
}

/** "$72.59" → 72.59 */
export function parsePrice(text: string): number {
  const match = text.replace(",", "").match(/-?\d+(\.\d+)?/);
  if (!match) throw new Error(`No price in "${text}"`);
  return Number(match[0]);
}

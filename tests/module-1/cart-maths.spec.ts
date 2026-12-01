import { expect, test } from "@playwright/test";
import { parsePrice, subtotal, totalPrice } from "../../src/cart";
import type { CartLine } from "../../src/types";

// Module 1: plain TypeScript, no browser. Playwright's test runner works fine for that too.

const headphones = { id: 5, name: "Bluetooth Headphones", price: 59.99 };
const lamp = { id: 9, name: "Desk Lamp", price: 24.99 };

test("subtotal adds price × quantity for every line", () => {
  const lines: CartLine[] = [
    { product: headphones, quantity: 1 },
    { product: lamp, quantity: 2 },
  ];
  expect(subtotal(lines)).toBe(109.97);
});

test("total adds 21% tax, like the shop's checkout", () => {
  // The checkout shows: Subtotal $59.99, Tax (21%) $12.60, Total $72.59
  expect(totalPrice([{ product: headphones, quantity: 1 }])).toBe(72.59);
});

test("an empty cart costs nothing", () => {
  expect(totalPrice([])).toBe(0);
});

test("parsePrice reads the price as the page shows it", () => {
  expect(parsePrice("$72.59")).toBe(72.59);
  expect(parsePrice("Total: $1,059.98")).toBe(1059.98);
  expect(() => parsePrice("FREE")).toThrow();
});

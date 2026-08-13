import { describe, expect, it } from "vitest";
import { computePricingTotals } from "./pricing";
import type { LineItem } from "./settings/pricing-table";

function item(overrides: Partial<LineItem> & Pick<LineItem, "id" | "name">): LineItem {
  return {
    quantity: 1,
    unitPriceMinor: 0,
    optional: false,
    includedByDefault: true,
    ...overrides,
  };
}

describe("computePricingTotals", () => {
  it("returns zero totals for no line items", () => {
    const result = computePricingTotals([], 0);
    expect(result.subtotalMinor).toBe(0);
    expect(result.taxMinor).toBe(0);
    expect(result.totalMinor).toBe(0);
    expect(result.lineItems).toEqual([]);
  });

  it("sums required line items with no tax", () => {
    const items = [
      item({ id: "a", name: "Design", unitPriceMinor: 50000 }),
      item({ id: "b", name: "Development", unitPriceMinor: 150000 }),
    ];
    const result = computePricingTotals(items, 0);
    expect(result.subtotalMinor).toBe(200000);
    expect(result.taxMinor).toBe(0);
    expect(result.totalMinor).toBe(200000);
  });

  it("multiplies quantity by unit price per line", () => {
    const items = [item({ id: "a", name: "Hours", quantity: 5, unitPriceMinor: 10000 })];
    const result = computePricingTotals(items, 0);
    expect(result.lineItems[0].lineTotalMinor).toBe(50000);
    expect(result.subtotalMinor).toBe(50000);
  });

  it("excludes an optional item that defaults to excluded", () => {
    const items = [
      item({ id: "a", name: "Base package", unitPriceMinor: 100000 }),
      item({
        id: "b",
        name: "Rush delivery",
        unitPriceMinor: 25000,
        optional: true,
        includedByDefault: false,
      }),
    ];
    const result = computePricingTotals(items, 0);
    expect(result.subtotalMinor).toBe(100000);
    expect(result.lineItems.find((i) => i.id === "b")?.included).toBe(false);
    expect(result.lineItems.find((i) => i.id === "b")?.lineTotalMinor).toBe(0);
  });

  it("includes an optional item that defaults to included", () => {
    const items = [
      item({
        id: "a",
        name: "Priority support",
        unitPriceMinor: 20000,
        optional: true,
        includedByDefault: true,
      }),
    ];
    const result = computePricingTotals(items, 0);
    expect(result.subtotalMinor).toBe(20000);
  });

  it("respects a client override toggling an optional item on", () => {
    const items = [
      item({
        id: "a",
        name: "Rush delivery",
        unitPriceMinor: 25000,
        optional: true,
        includedByDefault: false,
      }),
    ];
    const result = computePricingTotals(items, 0, { a: true });
    expect(result.subtotalMinor).toBe(25000);
    expect(result.lineItems[0].included).toBe(true);
  });

  it("respects a client override toggling an optional item off", () => {
    const items = [
      item({
        id: "a",
        name: "Priority support",
        unitPriceMinor: 20000,
        optional: true,
        includedByDefault: true,
      }),
    ];
    const result = computePricingTotals(items, 0, { a: false });
    expect(result.subtotalMinor).toBe(0);
    expect(result.lineItems[0].included).toBe(false);
  });

  it("ignores overrides for non-optional items -- they're always included", () => {
    const items = [item({ id: "a", name: "Base package", unitPriceMinor: 100000 })];
    const result = computePricingTotals(items, 0, { a: false });
    expect(result.lineItems[0].included).toBe(true);
    expect(result.subtotalMinor).toBe(100000);
  });

  it("applies a tax rate to the subtotal", () => {
    const items = [item({ id: "a", name: "Design", unitPriceMinor: 100000 })];
    const result = computePricingTotals(items, 10);
    expect(result.subtotalMinor).toBe(100000);
    expect(result.taxMinor).toBe(10000);
    expect(result.totalMinor).toBe(110000);
  });

  it("only taxes included optional items, not excluded ones", () => {
    const items = [
      item({ id: "a", name: "Base package", unitPriceMinor: 100000 }),
      item({
        id: "b",
        name: "Rush delivery",
        unitPriceMinor: 25000,
        optional: true,
        includedByDefault: false,
      }),
    ];
    const result = computePricingTotals(items, 10);
    expect(result.subtotalMinor).toBe(100000);
    expect(result.taxMinor).toBe(10000);
    expect(result.totalMinor).toBe(110000);
  });

  it("rounds fractional minor units from tax half away from zero", () => {
    // 100 minor units at 12.5% = 12.5 -> rounds up to 13.
    const items = [item({ id: "a", name: "Item", unitPriceMinor: 100 })];
    const result = computePricingTotals(items, 12.5);
    expect(result.taxMinor).toBe(13);
    expect(result.totalMinor).toBe(113);
  });

  it("rounds down when the fractional part is below half", () => {
    // 1050 minor units at 8.5% = 89.25 -> rounds down to 89.
    const items = [item({ id: "a", name: "Item", unitPriceMinor: 1050 })];
    const result = computePricingTotals(items, 8.5);
    expect(result.taxMinor).toBe(89);
    expect(result.totalMinor).toBe(1139);
  });

  it("handles a realistic multi-item proposal with a mix of required and optional items", () => {
    const items = [
      item({ id: "a", name: "Strategy", quantity: 1, unitPriceMinor: 250000 }),
      item({ id: "b", name: "Design", quantity: 2, unitPriceMinor: 150000 }),
      item({
        id: "c",
        name: "Extra revision round",
        quantity: 1,
        unitPriceMinor: 50000,
        optional: true,
        includedByDefault: false,
      }),
    ];
    const result = computePricingTotals(items, 7.5, { c: true });
    // subtotal = 250000 + 300000 + 50000 = 600000
    expect(result.subtotalMinor).toBe(600000);
    // tax = round(600000 * 0.075) = 45000
    expect(result.taxMinor).toBe(45000);
    expect(result.totalMinor).toBe(645000);
  });
});

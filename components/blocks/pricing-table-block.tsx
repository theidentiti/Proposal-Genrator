"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { EditableText } from "./editable-text";
import { computePricingTotals } from "@/lib/blocks/pricing";
import { formatMoney } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { BlockRendererProps } from "./types";

interface PricingTableBlockProps extends BlockRendererProps<"pricing_table"> {
  currency: string;
  /** Controlled include/exclude overrides for optional items. Omit to let
   * the component manage its own state (the public page's normal
   * behavior) -- the marketing hero demo passes these to drive the
   * "line item toggles off" moment from its own scripted sequence. */
  overrides?: Record<string, boolean>;
  onOverridesChange?: (
    update: Record<string, boolean> | ((prev: Record<string, boolean>) => Record<string, boolean>),
  ) => void;
}

export function PricingTableBlock({
  block,
  editable,
  onChange,
  currency,
  overrides: controlledOverrides,
  onOverridesChange,
}: PricingTableBlockProps) {
  const { settings } = block;
  // Client-side toggle state for optional items on the public page. In
  // the editor this stays untouched -- authors edit includedByDefault
  // directly, they don't "toggle" a preview cart.
  const [internalOverrides, setInternalOverrides] = useState<Record<string, boolean>>({});
  const overrides = controlledOverrides ?? internalOverrides;
  const setOverrides = onOverridesChange ?? setInternalOverrides;

  const totals = computePricingTotals(settings.lineItems, settings.taxRatePercent, overrides);

  function updateItem(id: string, patch: Partial<(typeof settings.lineItems)[number]>) {
    onChange?.({
      ...settings,
      lineItems: settings.lineItems.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  }

  function removeItem(id: string) {
    onChange?.({ ...settings, lineItems: settings.lineItems.filter((item) => item.id !== id) });
  }

  function addItem() {
    onChange?.({
      ...settings,
      lineItems: [
        ...settings.lineItems,
        {
          id: crypto.randomUUID(),
          name: "New item",
          quantity: 1,
          unitPriceMinor: 0,
          optional: false,
          includedByDefault: true,
        },
      ],
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10">
      <div className="overflow-hidden rounded-md border">
        {/* Narrow (mobile) viewports scroll horizontally instead of
         * clipping the table -- this is the client-facing page a phone
         * link gets opened on, so it has to hold up at ~360px wide. */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Item</th>
                <th className="w-16 px-3 py-2 text-right font-medium">Qty</th>
                <th className="w-28 px-3 py-2 text-right font-medium">Price</th>
                <th className="w-28 px-3 py-2 text-right font-medium">Total</th>
                {editable && <th className="w-8" />}
              </tr>
            </thead>
            <tbody>
              {totals.lineItems.map((computed) => {
                const item = settings.lineItems.find((i) => i.id === computed.id)!;
                return (
                  <tr key={item.id} className="border-t">
                    <td className="px-3 py-2 align-top">
                      <EditableText
                        as="span"
                        editable={editable}
                        value={item.name}
                        multiline={false}
                        className="block font-medium"
                        onChange={(name) => updateItem(item.id, { name })}
                      />
                      <EditableText
                        as="span"
                        editable={editable}
                        value={item.description ?? ""}
                        placeholder="Description…"
                        multiline={false}
                        className="block text-xs text-muted-foreground"
                        onChange={(description) => updateItem(item.id, { description })}
                      />
                      {item.optional &&
                        (editable ? (
                          <label className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Checkbox
                              checked={item.includedByDefault}
                              onCheckedChange={(checked) =>
                                updateItem(item.id, { includedByDefault: checked === true })
                              }
                            />
                            Included by default
                          </label>
                        ) : (
                          <label className="mt-1 flex items-center gap-1.5 text-xs">
                            <Checkbox
                              checked={overrides[item.id] ?? item.includedByDefault}
                              onCheckedChange={(checked) =>
                                setOverrides((prev) => ({ ...prev, [item.id]: checked === true }))
                              }
                            />
                            Include this item
                          </label>
                        ))}
                    </td>
                    <td className="px-3 py-2 text-right align-top">
                      {editable ? (
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(item.id, { quantity: Math.max(1, Number(e.target.value)) })
                          }
                          className="h-7 w-16 text-right"
                        />
                      ) : (
                        item.quantity
                      )}
                    </td>
                    <td className="px-3 py-2 text-right align-top">
                      {editable ? (
                        <Input
                          type="number"
                          min={0}
                          value={item.unitPriceMinor / 100}
                          onChange={(e) =>
                            updateItem(item.id, {
                              unitPriceMinor: Math.round(Math.max(0, Number(e.target.value)) * 100),
                            })
                          }
                          className="h-7 w-24 text-right"
                        />
                      ) : (
                        formatMoney(item.unitPriceMinor, currency)
                      )}
                    </td>
                    <td className="px-3 py-2 text-right align-top font-medium">
                      {formatMoney(computed.lineTotalMinor, currency)}
                    </td>
                    {editable && (
                      <td className="px-1 py-2 text-right align-top">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {editable && (
          <div className="border-t px-3 py-2">
            <Button type="button" variant="ghost" size="sm" onClick={addItem}>
              <Plus className="h-3.5 w-3.5" /> Add item
            </Button>
          </div>
        )}
        <div className="space-y-1 border-t bg-muted/30 px-3 py-2 text-right text-sm">
          <div className="text-muted-foreground">
            Subtotal: {formatMoney(totals.subtotalMinor, currency)}
          </div>
          <div className="text-muted-foreground">
            Tax ({settings.taxRatePercent}%): {formatMoney(totals.taxMinor, currency)}
          </div>
          <div className="text-base font-semibold">
            Total: {formatMoney(totals.totalMinor, currency)}
          </div>
        </div>
      </div>
    </div>
  );
}

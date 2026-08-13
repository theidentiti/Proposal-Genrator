import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"pricing_table">;
  onChange: (settings: BlockOfType<"pricing_table">["settings"]) => void;
  currency: string;
}

export function PricingTableSettings({ block, onChange, currency }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="tax-rate">Tax rate (%)</Label>
        <Input
          id="tax-rate"
          type="number"
          min={0}
          max={100}
          step={0.1}
          value={settings.taxRatePercent}
          onChange={(e) =>
            onChange({ ...settings, taxRatePercent: Math.min(100, Math.max(0, Number(e.target.value))) })
          }
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Currency is {currency}, set in the proposal settings drawer. Line items are edited
        directly in the table on the canvas.
      </p>
    </div>
  );
}

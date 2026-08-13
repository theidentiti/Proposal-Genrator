import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"payment">;
  onChange: (settings: BlockOfType<"payment">["settings"]) => void;
}

export function PaymentSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Amount due</Label>
        <Select
          value={settings.mode}
          onValueChange={(mode: "full" | "percentage_deposit" | "fixed_deposit" | null) => {
            if (!mode) return;
            if (mode === "full") onChange({ mode });
            else if (mode === "percentage_deposit") onChange({ mode, depositPercent: 50 });
            else onChange({ mode, depositAmountMinor: 0 });
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="full">Full amount</SelectItem>
            <SelectItem value="percentage_deposit">Percentage deposit</SelectItem>
            <SelectItem value="fixed_deposit">Fixed deposit</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {settings.mode === "percentage_deposit" && (
        <div className="space-y-2">
          <Label htmlFor="deposit-percent">Deposit percentage</Label>
          <Input
            id="deposit-percent"
            type="number"
            min={1}
            max={99}
            value={settings.depositPercent}
            onChange={(e) =>
              onChange({
                mode: "percentage_deposit",
                depositPercent: Math.min(99, Math.max(1, Number(e.target.value))),
              })
            }
          />
        </div>
      )}

      {settings.mode === "fixed_deposit" && (
        <div className="space-y-2">
          <Label htmlFor="deposit-amount">Deposit amount (major units)</Label>
          <Input
            id="deposit-amount"
            type="number"
            min={0}
            value={settings.depositAmountMinor / 100}
            onChange={(e) =>
              onChange({
                mode: "fixed_deposit",
                depositAmountMinor: Math.round(Math.max(0, Number(e.target.value)) * 100),
              })
            }
          />
        </div>
      )}
    </div>
  );
}

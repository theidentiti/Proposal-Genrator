"use client";

import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

// Starter currency list, not an exhaustive ISO 4217 set -- covers the
// currencies this build's Paystack/Stripe split (Prompt 10) actually
// needs plus a few common ones. Easy to extend later.
const CURRENCIES = ["USD", "EUR", "GBP", "NGN", "GHS", "KES", "ZAR", "CAD", "AUD", "INR"];

export interface ProposalSettingsValue {
  clientName: string;
  clientEmail: string;
  currency: string;
  expiresAt: string; // yyyy-mm-dd, or "" for no expiry
  brandColor: string; // "" for none
  logoUrl: string;
  paymentRequired: boolean;
}

interface ProposalSettingsDrawerProps {
  value: ProposalSettingsValue;
  onChange: (value: ProposalSettingsValue) => void;
}

export function ProposalSettingsDrawer({ value, onChange }: ProposalSettingsDrawerProps) {
  function set<K extends keyof ProposalSettingsValue>(key: K, next: ProposalSettingsValue[K]) {
    onChange({ ...value, [key]: next });
  }

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            <Settings2 className="h-3.5 w-3.5" /> Settings
          </Button>
        }
      />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Proposal settings</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-4">
          <div className="space-y-2">
            <Label htmlFor="client-name">Client name</Label>
            <Input
              id="client-name"
              value={value.clientName}
              onChange={(e) => set("clientName", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client-email">Client email</Label>
            <Input
              id="client-email"
              type="email"
              value={value.clientEmail}
              onChange={(e) => set("clientEmail", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select value={value.currency} onValueChange={(v) => v && set("currency", v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="expires-at">Expires on</Label>
            <Input
              id="expires-at"
              type="date"
              value={value.expiresAt}
              onChange={(e) => set("expiresAt", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="brand-color">Brand color</Label>
            <div className="flex items-center gap-2">
              <input
                id="brand-color"
                type="color"
                value={value.brandColor || "#111827"}
                onChange={(e) => set("brandColor", e.target.value)}
                className="h-8 w-10 rounded border"
              />
              <Input
                value={value.brandColor}
                placeholder="#111827"
                onChange={(e) => set("brandColor", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo-url">Your logo URL</Label>
            <Input
              id="logo-url"
              value={value.logoUrl}
              placeholder="https://…"
              onChange={(e) => set("logoUrl", e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <Label htmlFor="payment-required">Payment required to accept</Label>
              <p className="text-xs text-muted-foreground">
                When off, a signature alone completes acceptance.
              </p>
            </div>
            <Switch
              id="payment-required"
              checked={value.paymentRequired}
              onCheckedChange={(checked) => set("paymentRequired", checked)}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

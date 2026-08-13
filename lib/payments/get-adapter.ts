import "server-only";
import type { PaymentProvider } from "@/types/supabase";
import type { PaymentProviderAdapter } from "./types";
import { stripeAdapter } from "./stripe-adapter";
import { paystackAdapter } from "./paystack-adapter";

export function getAdapter(provider: PaymentProvider): PaymentProviderAdapter {
  switch (provider) {
    case "stripe":
      return stripeAdapter;
    case "paystack":
      return paystackAdapter;
  }
}

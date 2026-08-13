// Mirrors the Postgres enum types created in
// supabase/migrations/20260813120100_create_enums.sql.

export type ProposalStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "signed"
  | "paid"
  | "expired"
  | "declined"
  | "archived";

export type PaymentProvider = "paystack" | "stripe";

export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

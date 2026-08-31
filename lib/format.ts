// Locale is pinned rather than left `undefined` (which resolves to
// whatever "default locale" the current runtime picks) on purpose: for a
// component that gets server-rendered and then hydrated, the Node.js
// server process and the browser can resolve different default locales
// (e.g. "$3,500.00" vs "US$3,500.00" for the same USD amount), which
// React flags as a hydration mismatch since the server and client markup
// genuinely differ. Pinning to en-US makes the output deterministic
// regardless of the server/browser's own locale settings. If per-user
// locale formatting is ever wanted, it needs to come from explicit user
// state (e.g. a cookie), never the ambient runtime default.
const FORMAT_LOCALE = "en-US";

// Money is always integer minor units + a currency code (CLAUDE.md rule).
// Converting minor -> major units correctly requires knowing each
// currency's fraction digits (USD/NGN = 2, JPY = 0, etc.) -- rather than
// hardcoding /100, this reads the digit count Intl already knows for the
// given currency.
export function formatMoney(amountMinor: number, currency: string): string {
  const formatter = new Intl.NumberFormat(FORMAT_LOCALE, {
    style: "currency",
    currency,
  });
  const fractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  const amountMajor = amountMinor / 10 ** fractionDigits;
  return formatter.format(amountMajor);
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = date.getTime() - Date.now();
  const diffMinutes = Math.round(diffMs / 60000);
  const rtf = new Intl.RelativeTimeFormat(FORMAT_LOCALE, { numeric: "auto" });

  const abs = Math.abs(diffMinutes);
  if (abs < 60) return rtf.format(diffMinutes, "minute");
  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");
  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) return rtf.format(diffDays, "day");
  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) return rtf.format(diffMonths, "month");
  const diffYears = Math.round(diffMonths / 12);
  return rtf.format(diffYears, "year");
}

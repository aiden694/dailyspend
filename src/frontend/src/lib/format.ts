import {
  type Category,
  type CategoryKey,
  getCategoryKey,
} from "@/types/expense";

/**
 * Format a bigint amount (stored as cents/smallest unit) to a USD string.
 * The backend stores amounts as integers representing cents.
 */
export function formatCurrency(
  amount: bigint | number,
  opts?: { compact?: boolean },
): string {
  const num = typeof amount === "bigint" ? Number(amount) : amount;
  const dollars = num / 100;

  if (opts?.compact && Math.abs(dollars) >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(dollars);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

/**
 * Format an ISO date string (YYYY-MM-DD) to a human-readable form.
 */
export function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Return today's date as YYYY-MM-DD.
 */
export function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Returns a relative label like "Today", "Yesterday", or the formatted date.
 */
export function relativeDate(dateStr: string): string {
  const today = todayISO();
  if (dateStr === today) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === yesterday.toISOString().split("T")[0]) return "Yesterday";
  return formatDate(dateStr);
}

/**
 * Convert a dollars string (e.g. "12.50") to bigint cents.
 */
export function dollarsToCents(value: string): bigint {
  const parsed = Number.parseFloat(value);
  if (Number.isNaN(parsed)) return 0n;
  return BigInt(Math.round(parsed * 100));
}

export function getCategoryLabel(category: Category): string {
  const key = getCategoryKey(category) as CategoryKey;
  const labels: Record<CategoryKey, string> = {
    Food: "Food & Drink",
    Transport: "Transport",
    Utilities: "Utilities",
    Entertainment: "Entertainment",
    Other: "Other",
  };
  return labels[key];
}

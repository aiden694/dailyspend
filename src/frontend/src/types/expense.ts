export type ExpenseId = bigint;

// Import enum from backend bindings and re-export for consumers
import { Category } from "@/backend";
export { Category };

export interface Expense {
  id: ExpenseId;
  userId: string;
  amount: bigint;
  category: Category;
  date: string;
  description: string;
}

export interface ExpenseFilter {
  startDate?: string;
  endDate?: string;
  category?: Category;
}

export interface CategorySummary {
  category: Category;
  total: bigint;
  count: bigint;
}

export interface ExpenseSummary {
  totalAmount: bigint;
  dailyAverage: bigint;
  byCategory: CategorySummary[];
  expenseCount: bigint;
}

export type CategoryKey =
  | "Food"
  | "Transport"
  | "Utilities"
  | "Entertainment"
  | "Other";

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  Food: "Food & Drink",
  Transport: "Transport",
  Utilities: "Utilities",
  Entertainment: "Entertainment",
  Other: "Other",
};

export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  Food: "oklch(0.65 0.22 29)",
  Transport: "oklch(0.62 0.20 255)",
  Utilities: "oklch(0.62 0.19 155)",
  Entertainment: "oklch(0.75 0.19 70)",
  Other: "oklch(0.60 0.22 300)",
};

export function getCategoryKey(category: Category): CategoryKey {
  // Category is now an enum string
  return category as unknown as CategoryKey;
}

export function makeCategoryVariant(key: CategoryKey): Category {
  return key as unknown as Category;
}

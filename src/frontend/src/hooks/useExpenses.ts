import { createActor } from "@/backend";
import type {
  Category,
  Expense,
  ExpenseFilter,
  ExpenseSummary,
} from "@/types/expense";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Query keys ────────────────────────────────────────────────────────────
const KEYS = {
  expenses: (filter?: ExpenseFilter) =>
    filter ? (["expenses", filter] as const) : (["expenses"] as const),
  summary: (filter?: ExpenseFilter) =>
    filter
      ? (["expenses", "summary", filter] as const)
      : (["expenses", "summary"] as const),
};

// ─── Read hooks ────────────────────────────────────────────────────────────
export function useExpenses(filter?: ExpenseFilter) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Expense[]>({
    queryKey: KEYS.expenses(filter),
    queryFn: async () => {
      if (!actor) return [];
      const result = await (
        actor as unknown as {
          getExpenses: (f: ExpenseFilter) => Promise<Expense[]>;
        }
      ).getExpenses(filter ?? {});
      return result;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useExpenseSummary(filter?: ExpenseFilter) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ExpenseSummary>({
    queryKey: KEYS.summary(filter),
    queryFn: async () => {
      if (!actor) {
        return {
          totalAmount: 0n,
          dailyAverage: 0n,
          byCategory: [],
          expenseCount: 0n,
        } satisfies ExpenseSummary;
      }
      const result = await (
        actor as unknown as {
          getExpenseSummary: (f: ExpenseFilter) => Promise<ExpenseSummary>;
        }
      ).getExpenseSummary(filter ?? {});
      return result;
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutation helpers ──────────────────────────────────────────────────────
export interface CreateExpenseInput {
  amount: bigint;
  category: Category;
  date: string;
  description: string;
}

export interface UpdateExpenseInput {
  id: bigint;
  amount: bigint;
  category: Category;
  date: string;
  description: string;
}

export function useCreateExpense() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateExpenseInput) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          createExpense: (args: CreateExpenseInput) => Promise<Expense>;
        }
      ).createExpense({
        amount: input.amount,
        category: input.category,
        date: input.date,
        description: input.description,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

export function useUpdateExpense() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateExpenseInput) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          updateExpense: (args: UpdateExpenseInput) => Promise<boolean>;
        }
      ).updateExpense({
        id: input.id,
        amount: input.amount,
        category: input.category,
        date: input.date,
        description: input.description,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

export function useDeleteExpense() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { deleteExpense: (id: bigint) => Promise<boolean> }
      ).deleteExpense(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CategorySummary {
    total: bigint;
    count: bigint;
    category: Category;
}
export interface CreateExpenseArgs {
    date: string;
    description: string;
    category: Category;
    amount: bigint;
}
export type ExpenseId = bigint;
export interface UpdateExpenseArgs {
    id: ExpenseId;
    date: string;
    description: string;
    category: Category;
    amount: bigint;
}
export interface Expense {
    id: ExpenseId;
    userId: Principal;
    date: string;
    description: string;
    category: Category;
    amount: bigint;
}
export interface ExpenseFilter {
    endDate?: string;
    category?: Category;
    startDate?: string;
}
export interface ExpenseSummary {
    expenseCount: bigint;
    dailyAverage: bigint;
    totalAmount: bigint;
    byCategory: Array<CategorySummary>;
}
export enum Category {
    Food = "Food",
    Entertainment = "Entertainment",
    Other = "Other",
    Transport = "Transport",
    Utilities = "Utilities"
}
export interface backendInterface {
    createExpense(args: CreateExpenseArgs): Promise<Expense>;
    deleteExpense(id: ExpenseId): Promise<boolean>;
    getExpenseSummary(filter: ExpenseFilter): Promise<ExpenseSummary>;
    getExpenses(filter: ExpenseFilter): Promise<Array<Expense>>;
    updateExpense(args: UpdateExpenseArgs): Promise<boolean>;
}

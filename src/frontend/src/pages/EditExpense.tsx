import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useExpenses, useUpdateExpense } from "@/hooks/useExpenses";
import { dollarsToCents, formatCurrency } from "@/lib/format";
import {
  CATEGORY_LABELS,
  type CategoryKey,
  getCategoryKey,
  makeCategoryVariant,
} from "@/types/expense";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function EditExpense() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/edit/$id" });
  const { data: expenses, isLoading } = useExpenses();
  const updateMutation = useUpdateExpense();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategoryKey | "">("");
  const [date, setDate] = useState("");

  const expense = expenses?.find((e) => String(e.id) === id);

  useEffect(() => {
    if (expense) {
      setAmount((Number(expense.amount) / 100).toFixed(2));
      setDescription(expense.description);
      setCategory(getCategoryKey(expense.category) as CategoryKey);
      setDate(expense.date);
    }
  }, [expense]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expense || !category) return;
    const cents = dollarsToCents(amount);
    if (cents <= 0n) {
      toast.error("Enter a valid amount");
      return;
    }

    updateMutation.mutate(
      {
        id: expense.id,
        amount: cents,
        category: makeCategoryVariant(category),
        date,
        description,
      },
      {
        onSuccess: () => {
          toast.success("Expense updated!");
          navigate({ to: "/" });
        },
        onError: () => toast.error("Failed to update expense"),
      },
    );
  };

  if (isLoading) {
    return (
      <div
        className="max-w-md space-y-4"
        data-ocid="edit_expense.loading_state"
      >
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="max-w-md" data-ocid="edit_expense.error_state">
        <p className="text-muted-foreground">Expense not found.</p>
        <Button
          variant="link"
          onClick={() => navigate({ to: "/" })}
          className="px-0"
        >
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md" data-ocid="edit_expense.page">
      <button
        type="button"
        onClick={() => navigate({ to: "/" })}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        data-ocid="edit_expense.back_button"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <h1 className="font-display text-2xl font-bold text-foreground mb-1">
        Edit Expense
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        Current: {formatCurrency(expense.amount)}
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border/60 rounded-xl p-6 space-y-5"
      >
        {/* Amount */}
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount (USD)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <Input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-7"
              required
              data-ocid="edit_expense.amount_input"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            placeholder="e.g. Coffee, Groceries"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            data-ocid="edit_expense.description_input"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as CategoryKey)}
          >
            <SelectTrigger
              id="category"
              data-ocid="edit_expense.category_select"
            >
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            data-ocid="edit_expense.date_input"
          />
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => navigate({ to: "/" })}
            data-ocid="edit_expense.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={updateMutation.isPending}
            data-ocid="edit_expense.submit_button"
          >
            {updateMutation.isPending ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}

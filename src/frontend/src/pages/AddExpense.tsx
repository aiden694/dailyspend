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
import { useCreateExpense } from "@/hooks/useExpenses";
import { dollarsToCents } from "@/lib/format";
import {
  CATEGORY_LABELS,
  type CategoryKey,
  makeCategoryVariant,
} from "@/types/expense";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AddExpense() {
  const navigate = useNavigate();
  const createMutation = useCreateExpense();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const search = useSearch({ strict: false }) as { category?: string };
  const [category, setCategory] = useState<CategoryKey | "">(
    (): CategoryKey | "" => {
      const c = search?.category;
      if (c && Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, c))
        return c as CategoryKey;
      return "";
    },
  );
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      toast.error("Please select a category");
      return;
    }
    const cents = dollarsToCents(amount);
    if (cents <= 0n) {
      toast.error("Enter a valid amount");
      return;
    }

    createMutation.mutate(
      {
        amount: cents,
        category: makeCategoryVariant(category),
        date,
        description,
      },
      {
        onSuccess: () => {
          toast.success("Expense added!");
          navigate({ to: "/" });
        },
        onError: () => toast.error("Failed to add expense"),
      },
    );
  };

  return (
    <div className="max-w-md" data-ocid="add_expense.page">
      <button
        type="button"
        onClick={() => navigate({ to: "/" })}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        data-ocid="add_expense.back_button"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <h1 className="font-display text-2xl font-bold text-foreground mb-6">
        Add Expense
      </h1>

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
              data-ocid="add_expense.amount_input"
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
            data-ocid="add_expense.description_input"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as CategoryKey)}
            data-ocid="add_expense.category_select"
          >
            <SelectTrigger
              id="category"
              data-ocid="add_expense.category_select"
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
            data-ocid="add_expense.date_input"
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={createMutation.isPending}
          data-ocid="add_expense.submit_button"
        >
          {createMutation.isPending ? "Saving…" : "Add Expense"}
        </Button>
      </form>
    </div>
  );
}

import type { Category } from "@/backend";
import CSVImport from "@/components/CSVImport";
import { Badge } from "@/components/ui/badge";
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
import {
  useDeleteExpense,
  useExpenseSummary,
  useExpenses,
} from "@/hooks/useExpenses";
import { formatCurrency, getCategoryLabel, relativeDate } from "@/lib/format";
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  type CategoryKey,
  getCategoryKey,
} from "@/types/expense";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Calendar,
  FilterX,
  Hash,
  Pencil,
  PlusCircle,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";

const CATEGORY_BADGE_CLASSES: Record<CategoryKey, string> = {
  Food: "bg-primary/10 text-primary border-primary/20",
  Transport: "bg-accent/10 text-accent-foreground border-accent/20",
  Utilities: "bg-secondary text-secondary-foreground border-border",
  Entertainment: "bg-muted text-muted-foreground border-border",
  Other: "bg-muted text-muted-foreground border-border",
};

const ALL_CATEGORIES: { key: CategoryKey; label: string }[] = (
  Object.entries(CATEGORY_LABELS) as [CategoryKey, string][]
).map(([key, label]) => ({ key, label }));

function SummaryCard({
  label,
  value,
  icon: Icon,
}: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="bg-card border border-border/60 rounded-xl p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
          {label}
        </p>
        <p className="text-2xl font-display font-bold text-foreground truncate">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | CategoryKey>(
    "all",
  );

  const activeFilter = {
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
    ...(categoryFilter !== "all"
      ? { category: categoryFilter as unknown as Category }
      : {}),
  };

  const hasFilter = startDate || endDate || categoryFilter !== "all";

  const navigate = useNavigate();

  const { data: expenses, isLoading: expLoading } = useExpenses(
    Object.keys(activeFilter).length > 0 ? activeFilter : undefined,
  );
  const { data: summary, isLoading: sumLoading } = useExpenseSummary(
    Object.keys(activeFilter).length > 0 ? activeFilter : undefined,
  );
  const deleteMutation = useDeleteExpense();

  const isLoading = expLoading || sumLoading;

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
    setCategoryFilter("all");
  };

  const handleDelete = (id: bigint, description: string) => {
    if (!window.confirm(`Delete "${description}"?`)) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Expense deleted"),
      onError: () => toast.error("Failed to delete expense"),
    });
  };

  const chartData =
    summary?.byCategory
      .filter((cs) => Number(cs.total) > 0)
      .map((cs) => ({
        name: getCategoryLabel(cs.category),
        value: Number(cs.total),
        fill: CATEGORY_COLORS[getCategoryKey(cs.category) as CategoryKey],
      })) ?? [];

  const chartTotal = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-8" data-ocid="dashboard.page">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            style={{ background: CATEGORY_COLORS.Transport }}
            className="text-white hover:opacity-90 border-0 shadow-sm transition-opacity"
            onClick={() =>
              navigate({ to: "/add", search: { category: "Transport" } })
            }
            data-ocid="dashboard.quick_transport_button"
          >
            🚌 Quick Transport
          </Button>
          <CSVImport />
          <Button asChild size="sm" data-ocid="dashboard.add_button">
            <Link to="/add">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Add Expense
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div
        className="bg-card border border-border/60 rounded-xl p-4"
        data-ocid="dashboard.filters.panel"
      >
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1 min-w-[140px]">
            <Label
              htmlFor="filter-start"
              className="text-xs text-muted-foreground"
            >
              From
            </Label>
            <Input
              id="filter-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-8 text-sm"
              data-ocid="dashboard.filters.start_input"
            />
          </div>
          <div className="flex flex-col gap-1 min-w-[140px]">
            <Label
              htmlFor="filter-end"
              className="text-xs text-muted-foreground"
            >
              To
            </Label>
            <Input
              id="filter-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-8 text-sm"
              data-ocid="dashboard.filters.end_input"
            />
          </div>
          <div className="flex flex-col gap-1 min-w-[160px]">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select
              value={categoryFilter}
              onValueChange={(v) => setCategoryFilter(v as "all" | CategoryKey)}
            >
              <SelectTrigger
                className="h-8 text-sm"
                data-ocid="dashboard.filters.category_select"
              >
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {ALL_CATEGORIES.map(({ key, label }) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 text-muted-foreground hover:text-foreground"
              data-ocid="dashboard.filters.clear_button"
            >
              <FilterX className="w-3.5 h-3.5 mr-1.5" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      {isLoading ? (
        <div className="grid sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <motion.div
          className="grid sm:grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <SummaryCard
            label="Total Spending"
            value={formatCurrency(summary?.totalAmount ?? 0n)}
            icon={TrendingDown}
          />
          <SummaryCard
            label="Daily Average"
            value={formatCurrency(summary?.dailyAverage ?? 0n)}
            icon={Calendar}
          />
          <SummaryCard
            label="Transactions"
            value={String(summary?.expenseCount ?? 0n)}
            icon={Hash}
          />
        </motion.div>
      )}

      {/* Chart + expense list */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pie chart */}
        <div
          className="bg-card border border-border/60 rounded-xl p-5 flex flex-col"
          data-ocid="dashboard.chart.panel"
        >
          <h2 className="font-semibold text-foreground mb-1">
            Spending by Category
          </h2>
          <p className="text-xs text-muted-foreground mb-4">
            Where your money goes
          </p>
          {chartData.length === 0 ? (
            <div
              className="flex-1 flex flex-col items-center justify-center py-12 gap-3"
              data-ocid="dashboard.chart.empty_state"
            >
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <Hash className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground text-sm">
                No spending data yet
              </p>
              <p className="text-xs text-muted-foreground text-center max-w-[180px]">
                Add your first expense to see a colorful breakdown here.
              </p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={3}
                    dataKey="value"
                    labelLine={false}
                    label={({
                      cx,
                      cy,
                      midAngle,
                      innerRadius,
                      outerRadius,
                      percent,
                    }: {
                      cx: number;
                      cy: number;
                      midAngle: number;
                      innerRadius: number;
                      outerRadius: number;
                      percent: number;
                    }) => {
                      if (percent < 0.05) return null;
                      const RADIAN = Math.PI / 180;
                      const radius =
                        innerRadius + (outerRadius - innerRadius) * 0.5;
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);
                      return (
                        <text
                          x={x}
                          y={y}
                          fill="white"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={13}
                          fontWeight={700}
                        >
                          {`${(percent * 100).toFixed(0)}%`}
                        </text>
                      );
                    }}
                  >
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.fill}
                        stroke="transparent"
                        style={{
                          filter: `drop-shadow(0 2px 6px ${entry.fill}55)`,
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0];
                      const pct =
                        chartTotal > 0
                          ? (((d.value as number) / chartTotal) * 100).toFixed(
                              1,
                            )
                          : "0";
                      return (
                        <div className="bg-card border border-border shadow-lg rounded-xl px-4 py-3 min-w-[160px]">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ background: d.payload.fill }}
                            />
                            <span className="font-semibold text-sm text-foreground">
                              {d.name}
                            </span>
                          </div>
                          <div className="text-xl font-bold text-foreground">
                            {formatCurrency(d.value as number)}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {pct}% of total
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="mt-4 grid grid-cols-1 gap-2">
                {chartData.map((entry) => {
                  const pct =
                    chartTotal > 0
                      ? ((entry.value / chartTotal) * 100).toFixed(1)
                      : "0";
                  return (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between text-xs gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ background: entry.fill }}
                        />
                        <span className="text-muted-foreground truncate">
                          {entry.name}
                        </span>
                        <span className="text-muted-foreground/60 shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <span className="font-semibold text-foreground shrink-0">
                        {formatCurrency(entry.value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Expense list */}
        <div className="lg:col-span-2 bg-card border border-border/60 rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-4">
            {hasFilter ? "Filtered Expenses" : "Recent Expenses"}
          </h2>
          {isLoading ? (
            <div className="space-y-3" data-ocid="dashboard.loading_state">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : expenses && expenses.length > 0 ? (
            <ul className="space-y-2" data-ocid="dashboard.list">
              {[...expenses]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((expense, idx) => {
                  const catKey = getCategoryKey(
                    expense.category,
                  ) as CategoryKey;
                  return (
                    <motion.li
                      key={String(expense.id)}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-background border border-border/40 hover:border-border transition-colors"
                      data-ocid={`dashboard.item.${idx + 1}`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-foreground truncate">
                          {expense.description ||
                            getCategoryLabel(expense.category)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {relativeDate(expense.date)}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={CATEGORY_BADGE_CLASSES[catKey]}
                      >
                        {getCategoryLabel(expense.category)}
                      </Badge>
                      <span className="font-semibold text-sm text-foreground shrink-0">
                        {formatCurrency(expense.amount)}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          asChild
                          aria-label="Edit expense"
                          data-ocid={`dashboard.edit_button.${idx + 1}`}
                        >
                          <Link
                            to="/edit/$id"
                            params={{ id: String(expense.id) }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            handleDelete(expense.id, expense.description)
                          }
                          aria-label="Delete expense"
                          data-ocid={`dashboard.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </motion.li>
                  );
                })}
            </ul>
          ) : (
            <div
              className="text-center py-12 space-y-3"
              data-ocid="dashboard.empty_state"
            >
              <div className="w-12 h-12 rounded-xl bg-muted mx-auto flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-foreground font-medium">
                {hasFilter ? "No matching expenses" : "No expenses yet"}
              </p>
              <p className="text-sm text-muted-foreground">
                {hasFilter
                  ? "Try adjusting your filters to see more results."
                  : "Start tracking your spending by adding your first expense."}
              </p>
              {!hasFilter && (
                <Button
                  asChild
                  size="sm"
                  className="mt-2"
                  data-ocid="dashboard.empty_add_button"
                >
                  <Link to="/add">
                    <PlusCircle className="w-4 h-4 mr-1.5" />
                    Add Expense
                  </Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

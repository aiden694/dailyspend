import { h as useNavigate, n as useParams, r as reactExports, j as jsxRuntimeExports, k as Skeleton, B as Button, b as ue } from "./index-BlE_RwS9.js";
import { l as useExpenses, z as useUpdateExpense, p as getCategoryKey, w as formatCurrency, L as Label, I as Input, S as Select, r as SelectTrigger, s as SelectValue, t as SelectContent, y as CATEGORY_LABELS, v as SelectItem, k as dollarsToCents, m as makeCategoryVariant } from "./select-7zEHSIUv.js";
import { A as ArrowLeft } from "./arrow-left-Cq1LN5tB.js";
function EditExpense() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/edit/$id" });
  const { data: expenses, isLoading } = useExpenses();
  const updateMutation = useUpdateExpense();
  const [amount, setAmount] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState("");
  const [date, setDate] = reactExports.useState("");
  const expense = expenses == null ? void 0 : expenses.find((e) => String(e.id) === id);
  reactExports.useEffect(() => {
    if (expense) {
      setAmount((Number(expense.amount) / 100).toFixed(2));
      setDescription(expense.description);
      setCategory(getCategoryKey(expense.category));
      setDate(expense.date);
    }
  }, [expense]);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!expense || !category) return;
    const cents = dollarsToCents(amount);
    if (cents <= 0n) {
      ue.error("Enter a valid amount");
      return;
    }
    updateMutation.mutate(
      {
        id: expense.id,
        amount: cents,
        category: makeCategoryVariant(category),
        date,
        description
      },
      {
        onSuccess: () => {
          ue.success("Expense updated!");
          navigate({ to: "/" });
        },
        onError: () => ue.error("Failed to update expense")
      }
    );
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "max-w-md space-y-4",
        "data-ocid": "edit_expense.loading_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-64 rounded-xl" })
        ]
      }
    );
  }
  if (!expense) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md", "data-ocid": "edit_expense.error_state", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Expense not found." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          variant: "link",
          onClick: () => navigate({ to: "/" }),
          className: "px-0",
          children: "Back to Dashboard"
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md", "data-ocid": "edit_expense.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => navigate({ to: "/" }),
        className: "flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors",
        "data-ocid": "edit_expense.back_button",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4" }),
          " Back to Dashboard"
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground mb-1", children: "Edit Expense" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground mb-6", children: [
      "Current: ",
      formatCurrency(expense.amount)
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: handleSubmit,
        className: "bg-card border border-border/60 rounded-xl p-6 space-y-5",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "amount", children: "Amount (USD)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground", children: "$" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "amount",
                  type: "number",
                  min: "0.01",
                  step: "0.01",
                  placeholder: "0.00",
                  value: amount,
                  onChange: (e) => setAmount(e.target.value),
                  className: "pl-7",
                  required: true,
                  "data-ocid": "edit_expense.amount_input"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "description", children: "Description" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "description",
                placeholder: "e.g. Coffee, Groceries",
                value: description,
                onChange: (e) => setDescription(e.target.value),
                "data-ocid": "edit_expense.description_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "category", children: "Category" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Select,
              {
                value: category,
                onValueChange: (v) => setCategory(v),
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    SelectTrigger,
                    {
                      id: "category",
                      "data-ocid": "edit_expense.category_select",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select a category" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: Object.keys(CATEGORY_LABELS).map((key) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: key, children: CATEGORY_LABELS[key] }, key)) })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "date", children: "Date" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "date",
                type: "date",
                value: date,
                onChange: (e) => setDate(e.target.value),
                required: true,
                "data-ocid": "edit_expense.date_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                className: "flex-1",
                onClick: () => navigate({ to: "/" }),
                "data-ocid": "edit_expense.cancel_button",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "submit",
                className: "flex-1",
                disabled: updateMutation.isPending,
                "data-ocid": "edit_expense.submit_button",
                children: updateMutation.isPending ? "Saving…" : "Save Changes"
              }
            )
          ] })
        ]
      }
    )
  ] });
}
export {
  EditExpense as default
};

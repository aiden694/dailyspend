import { h as useNavigate, r as reactExports, l as useSearch, j as jsxRuntimeExports, B as Button, b as ue } from "./index-BlE_RwS9.js";
import { j as useCreateExpense, y as CATEGORY_LABELS, L as Label, I as Input, S as Select, r as SelectTrigger, s as SelectValue, t as SelectContent, v as SelectItem, k as dollarsToCents, m as makeCategoryVariant } from "./select-7zEHSIUv.js";
import { A as ArrowLeft } from "./arrow-left-Cq1LN5tB.js";
function AddExpense() {
  const navigate = useNavigate();
  const createMutation = useCreateExpense();
  const [amount, setAmount] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const search = useSearch({ strict: false });
  const [category, setCategory] = reactExports.useState(
    () => {
      const c = search == null ? void 0 : search.category;
      if (c && Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, c))
        return c;
      return "";
    }
  );
  const [date, setDate] = reactExports.useState((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!category) {
      ue.error("Please select a category");
      return;
    }
    const cents = dollarsToCents(amount);
    if (cents <= 0n) {
      ue.error("Enter a valid amount");
      return;
    }
    createMutation.mutate(
      {
        amount: cents,
        category: makeCategoryVariant(category),
        date,
        description
      },
      {
        onSuccess: () => {
          ue.success("Expense added!");
          navigate({ to: "/" });
        },
        onError: () => ue.error("Failed to add expense")
      }
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md", "data-ocid": "add_expense.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => navigate({ to: "/" }),
        className: "flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors",
        "data-ocid": "add_expense.back_button",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4" }),
          " Back to Dashboard"
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground mb-6", children: "Add Expense" }),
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
                  "data-ocid": "add_expense.amount_input"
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
                "data-ocid": "add_expense.description_input"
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
                "data-ocid": "add_expense.category_select",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    SelectTrigger,
                    {
                      id: "category",
                      "data-ocid": "add_expense.category_select",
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
                "data-ocid": "add_expense.date_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "submit",
              className: "w-full",
              disabled: createMutation.isPending,
              "data-ocid": "add_expense.submit_button",
              children: createMutation.isPending ? "Saving…" : "Add Expense"
            }
          )
        ]
      }
    )
  ] });
}
export {
  AddExpense as default
};

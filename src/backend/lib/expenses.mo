import List "mo:core/List";
import Types "../types/expenses";
import Map "mo:core/Map";

module {
  public type Expense = Types.Expense;
  public type ExpenseId = Types.ExpenseId;
  public type ExpenseFilter = Types.ExpenseFilter;
  public type ExpenseSummary = Types.ExpenseSummary;
  public type CreateExpenseArgs = Types.CreateExpenseArgs;
  public type UpdateExpenseArgs = Types.UpdateExpenseArgs;
  public type Category = Types.Category;

  public func createExpense(
    expenses : List.List<Expense>,
    nextId : Nat,
    caller : Principal,
    args : CreateExpenseArgs,
  ) : (Expense, Nat) {
    let expense : Expense = {
      id = nextId;
      userId = caller;
      amount = args.amount;
      category = args.category;
      date = args.date;
      description = args.description;
    };
    expenses.add(expense);
    (expense, nextId + 1);
  };

  public func getExpenses(
    expenses : List.List<Expense>,
    caller : Principal,
    filter : ExpenseFilter,
  ) : [Expense] {
    expenses.filter(func(e) {
      if (e.userId != caller) return false;
      switch (filter.startDate) {
        case (?sd) { if (e.date < sd) return false };
        case null {};
      };
      switch (filter.endDate) {
        case (?ed) { if (e.date > ed) return false };
        case null {};
      };
      switch (filter.category) {
        case (?cat) { if (e.category != cat) return false };
        case null {};
      };
      true;
    }).toArray();
  };

  public func updateExpense(
    expenses : List.List<Expense>,
    caller : Principal,
    args : UpdateExpenseArgs,
  ) : Bool {
    var found = false;
    expenses.mapInPlace(func(e) {
      if (e.id == args.id and e.userId == caller) {
        found := true;
        { e with amount = args.amount; category = args.category; date = args.date; description = args.description };
      } else {
        e;
      };
    });
    found;
  };

  public func deleteExpense(
    expenses : List.List<Expense>,
    caller : Principal,
    id : ExpenseId,
  ) : Bool {
    let sizeBefore = expenses.size();
    let retained = expenses.filter(func(e) { e.id != id or e.userId != caller });
    let sizeAfter = retained.size();
    expenses.clear();
    expenses.append(retained);
    sizeAfter < sizeBefore;
  };

  public func getSummary(
    expenses : List.List<Expense>,
    caller : Principal,
    filter : ExpenseFilter,
  ) : ExpenseSummary {
    let filtered = getExpenses(expenses, caller, filter);
    let total = filtered.foldLeft<Expense, Int>(0, func(acc, e) { acc + e.amount });
    let count = filtered.size();

    // Compute per-category totals and counts
    let categories : [Types.Category] = [#Food, #Transport, #Utilities, #Entertainment, #Other];
    let byCategory = categories.map(func(cat) {
      let catExpenses = filtered.filter(func(e) { e.category == cat });
      let catTotal = catExpenses.foldLeft<Expense, Int>(0, func(acc, e) { acc + e.amount });
      { category = cat; total = catTotal; count = catExpenses.size() };
    });

    // Compute daily average: unique dates with at least one expense
    let uniqueDates = Map.empty<Text, Bool>();
    filtered.forEach(func(e) { uniqueDates.add(e.date, true) });
    let dayCount = uniqueDates.size();
    let dailyAvg : Int = if (dayCount == 0) 0 else total / dayCount.toInt();

    { totalAmount = total; dailyAverage = dailyAvg; byCategory; expenseCount = count };
  };
}

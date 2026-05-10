import List "mo:core/List";
import Types "../types/expenses";
import ExpensesLib "../lib/expenses";

mixin (expenses : List.List<Types.Expense>) {

  var nextExpenseId : Nat = 0;

  public shared ({ caller }) func createExpense(
    args : Types.CreateExpenseArgs
  ) : async Types.Expense {
    let (expense, newId) = ExpensesLib.createExpense(expenses, nextExpenseId, caller, args);
    nextExpenseId := newId;
    expense;
  };

  public shared query ({ caller }) func getExpenses(
    filter : Types.ExpenseFilter
  ) : async [Types.Expense] {
    ExpensesLib.getExpenses(expenses, caller, filter);
  };

  public shared ({ caller }) func updateExpense(
    args : Types.UpdateExpenseArgs
  ) : async Bool {
    ExpensesLib.updateExpense(expenses, caller, args);
  };

  public shared ({ caller }) func deleteExpense(
    id : Types.ExpenseId
  ) : async Bool {
    ExpensesLib.deleteExpense(expenses, caller, id);
  };

  public shared query ({ caller }) func getExpenseSummary(
    filter : Types.ExpenseFilter
  ) : async Types.ExpenseSummary {
    ExpensesLib.getSummary(expenses, caller, filter);
  };
}

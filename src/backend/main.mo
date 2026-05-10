import List "mo:core/List";
import Types "types/expenses";
import ExpensesApi "mixins/expenses-api";

actor {
  let expenses = List.empty<Types.Expense>();

  include ExpensesApi(expenses);
}

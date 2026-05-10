import List "mo:core/List";

module {
  public type ExpenseId = Nat;

  public type Category = {
    #Food;
    #Transport;
    #Utilities;
    #Entertainment;
    #Other;
  };

  public type Expense = {
    id : ExpenseId;
    userId : Principal;
    amount : Int;
    category : Category;
    date : Text;
    description : Text;
  };

  public type ExpenseFilter = {
    startDate : ?Text;
    endDate : ?Text;
    category : ?Category;
  };

  public type CategorySummary = {
    category : Category;
    total : Int;
    count : Nat;
  };

  public type ExpenseSummary = {
    totalAmount : Int;
    dailyAverage : Int;
    byCategory : [CategorySummary];
    expenseCount : Nat;
  };

  public type CreateExpenseArgs = {
    amount : Int;
    category : Category;
    date : Text;
    description : Text;
  };

  public type UpdateExpenseArgs = {
    id : ExpenseId;
    amount : Int;
    category : Category;
    date : Text;
    description : Text;
  };
}

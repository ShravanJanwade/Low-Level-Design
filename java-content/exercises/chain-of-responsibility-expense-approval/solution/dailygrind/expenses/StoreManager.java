package dailygrind.expenses;

/** Approves any expense up to $500. */
public final class StoreManager extends Approver {
    private static final long LIMIT_CENTS = 50_000;

    @Override
    public String review(Expense expense) {
        if (expense.amountCents() <= LIMIT_CENTS) {
            return "Approved by the store manager";
        }
        return passOn(expense);
    }
}

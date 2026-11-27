package dailygrind.expenses;

/** Approves any expense up to $5,000. */
public final class RegionalManager extends Approver {
    private static final long LIMIT_CENTS = 500_000;

    @Override
    public String review(Expense expense) {
        if (expense.amountCents() <= LIMIT_CENTS) {
            return "Approved by the regional manager";
        }
        return passOn(expense);
    }
}

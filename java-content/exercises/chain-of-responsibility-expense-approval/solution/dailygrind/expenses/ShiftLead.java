package dailygrind.expenses;

/** Approves supplies and repairs up to $50. Equipment always goes to a manager. */
public final class ShiftLead extends Approver {
    private static final long LIMIT_CENTS = 5_000;

    @Override
    public String review(Expense expense) {
        if (expense.category() != Category.EQUIPMENT && expense.amountCents() <= LIMIT_CENTS) {
            return "Approved by the shift lead";
        }
        return passOn(expense);
    }
}

package splitwise.exception;

/** Thrown when an expense id names no expense in the group. */
public final class ExpenseNotFoundException extends RuntimeException {
    public ExpenseNotFoundException(String expenseId) {
        super("No expense " + expenseId + " in this group");
    }
}

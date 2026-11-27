package dailygrind.expenses;

import java.util.Objects;

/** Someone who can approve expenses. Each approver decides or passes the expense up the chain. */
public abstract class Approver {
    private Approver next;

    /** Links the next approver and returns it, so a chain reads in order. */
    public final Approver then(Approver next) {
        this.next = Objects.requireNonNull(next, "next");
        return next;
    }

    /** Returns who approved the expense, or why nobody could. */
    public abstract String review(Expense expense);

    /** Hands the expense to the next approver, or rejects it at the end of the chain. */
    protected final String passOn(Expense expense) {
        if (next == null) {
            return "Rejected: nobody can approve " + expense.dollars();
        }
        return next.review(expense);
    }
}

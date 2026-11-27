package ruleengine.model;

import java.util.Objects;

/** One expense claim: who spent how much on what, in cents, and whether a receipt is attached. */
public record Expense(String id, String employee, Category category, long amountCents, boolean hasReceipt) {
    public Expense {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(employee, "employee");
        Objects.requireNonNull(category, "category");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("An expense must be at least one cent, got " + amountCents);
        }
    }
}

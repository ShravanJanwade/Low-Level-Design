package splitwise.model;

import java.util.Objects;

/** What one member owes another, in cents: the debtor pays the creditor. */
public record Debt(String debtor, String creditor, long cents) {
    public Debt {
        Objects.requireNonNull(debtor, "debtor");
        Objects.requireNonNull(creditor, "creditor");
        if (debtor.equals(creditor)) {
            throw new IllegalArgumentException("A member cannot owe themselves: " + debtor);
        }
        if (cents <= 0) {
            throw new IllegalArgumentException("A debt is at least one cent, got " + cents);
        }
    }
}

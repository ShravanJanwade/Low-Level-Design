package dailygrind.expenses;

import java.util.Objects;

/** A cost someone at the café wants approved. */
public record Expense(String description, long amountCents, Category category) {
    private static final int CENTS_PER_DOLLAR = 100;

    public Expense {
        Objects.requireNonNull(description, "description");
        Objects.requireNonNull(category, "category");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("an expense must cost something");
        }
    }

    /** The amount as dollars and cents, such as $38.00. */
    public String dollars() {
        return String.format("$%d.%02d", amountCents / CENTS_PER_DOLLAR, amountCents % CENTS_PER_DOLLAR);
    }
}

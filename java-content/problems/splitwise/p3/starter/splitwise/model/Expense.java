package splitwise.model;

import java.util.List;
import java.util.Objects;

/** One recorded expense: who paid, how much, and each participant's share of it. */
public record Expense(String id, String description, String paidBy, long amountCents, List<Share> shares) {
    public Expense {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(description, "description");
        Objects.requireNonNull(paidBy, "paidBy");
        shares = List.copyOf(Objects.requireNonNull(shares, "shares"));
        if (amountCents <= 0) {
            throw new IllegalArgumentException("An expense is at least one cent, got " + amountCents);
        }
        long total = shares.stream().mapToLong(Share::cents).sum();
        if (total != amountCents) {
            throw new IllegalArgumentException(
                    "The shares add up to " + total + " cents, but the expense is " + amountCents);
        }
    }
}

package dailygrind.staff;

import java.util.Objects;

/** A barista's meal card: the café tops it up each week, and baristas spend it on food and drinks. */
public class MealCard {
    private final String owner;
    private long balanceCents;

    public MealCard(String owner, long openingCents) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("a card cannot open with a negative balance, was " + openingCents);
        }
        this.owner = Objects.requireNonNull(owner, "owner");
        this.balanceCents = openingCents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public String owner() {
        return owner;
    }

    public void spend(long cents) {
        requirePositive(cents);
        if (cents > balanceCents) {
            throw new IllegalArgumentException(owner + "'s card has " + balanceCents + " cents, not " + cents);
        }
        balanceCents -= cents;
    }

    public void topUp(long cents) {
        requirePositive(cents);
        balanceCents += cents;
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be more than 0 cents, was " + cents);
        }
    }
}

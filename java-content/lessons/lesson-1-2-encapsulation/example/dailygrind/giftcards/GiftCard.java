package dailygrind.giftcards;

import java.util.Objects;

/** A Daily Grind gift card. Its balance changes only through load and spend, and never drops below zero. */
public final class GiftCard {
    private final String code;
    private long balanceCents;

    public GiftCard(String code, long openingCents) {
        requirePositive(openingCents);
        this.code = Objects.requireNonNull(code, "code");
        this.balanceCents = openingCents;
    }

    public void load(long cents) {
        requirePositive(cents);
        balanceCents += cents;
    }

    public void spend(long cents) {
        requirePositive(cents);
        if (cents > balanceCents) {
            throw new IllegalArgumentException("Card " + code + " has " + balanceCents + " cents, not " + cents);
        }
        balanceCents -= cents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public String code() {
        return code;
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be more than 0 cents, was " + cents);
        }
    }
}

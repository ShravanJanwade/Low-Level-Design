package dailygrind.giftcards;

import java.util.Objects;

/** A Daily Grind gift card. Its balance changes only through load and spend. */
public class GiftCard {
    public static final long MAX_BALANCE_CENTS = 50_000;

    private final String code;
    private long balanceCents;

    public GiftCard(String code, long openingCents) {
        requirePositive(openingCents);
        this.code = Objects.requireNonNull(code, "code");
        this.balanceCents = openingCents;
    }

    public void load(long cents) {
        requirePositive(cents);
        if (balanceCents + cents > MAX_BALANCE_CENTS) {
            throw new IllegalArgumentException("a card holds at most " + MAX_BALANCE_CENTS + " cents");
        }
        balanceCents += cents;
    }

    public void spend(long cents) {
        requirePositive(cents);
        if (cents > balanceCents) {
            throw new IllegalArgumentException("Card " + code + " can't cover " + cents + " cents");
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
            throw new IllegalArgumentException("amount must be more than 0 cents");
        }
    }
}

package dailygrind.giftcards;

import java.util.Objects;

/** A Daily Grind gift card: a code, a balance in cents, and a count of the payments taken. */
public class GiftCard {
    static final long MAX_BALANCE_CENTS = 50_000;

    private final String code;
    private long balanceCents;
    private int paymentCount;

    public GiftCard(String code, long balanceCents) {
        if (balanceCents <= 0 || balanceCents > MAX_BALANCE_CENTS) {
            throw new IllegalArgumentException(
                    "A new card holds 1 to " + MAX_BALANCE_CENTS + " cents, not " + balanceCents);
        }
        this.code = Objects.requireNonNull(code, "code");
        this.balanceCents = balanceCents;
    }

    /** Adds money to the card, up to the maximum balance. */
    public void topUp(long cents) {
        requirePositive(cents);
        if (balanceCents + cents > MAX_BALANCE_CENTS) {
            throw new IllegalStateException("A card holds at most " + MAX_BALANCE_CENTS + " cents");
        }
        balanceCents += cents;
    }

    /** Takes a payment from the card and counts it. */
    public void pay(long cents) {
        requirePositive(cents);
        if (!canCover(cents)) {
            throw new IllegalStateException("The card holds only " + balanceCents + " cents");
        }
        balanceCents -= cents;
        paymentCount++;
    }

    public boolean canCover(long cents) {
        return cents <= balanceCents;
    }

    public String code() {
        return code;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public int paymentCount() {
        return paymentCount;
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("An amount must be more than 0 cents, not " + cents);
        }
    }
}

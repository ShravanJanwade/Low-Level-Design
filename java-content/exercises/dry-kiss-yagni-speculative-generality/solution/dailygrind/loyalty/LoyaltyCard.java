package dailygrind.loyalty;

/** A Daily Grind loyalty card: one stamp per drink, and ten stamps earn a free drink. */
public final class LoyaltyCard {
    private static final int STAMPS_PER_FREE_DRINK = 10;

    private int stamps;

    /** Adds one stamp for each drink bought. */
    public void buy(int drinks) {
        if (drinks <= 0) {
            throw new IllegalArgumentException("Buy at least one drink");
        }
        stamps += drinks;
    }

    public int stamps() {
        return stamps;
    }

    public boolean hasFreeDrink() {
        return stamps >= STAMPS_PER_FREE_DRINK;
    }

    /** Spends ten stamps on a free drink. */
    public void redeemFreeDrink() {
        if (!hasFreeDrink()) {
            throw new IllegalStateException("A free drink takes " + STAMPS_PER_FREE_DRINK + " stamps");
        }
        stamps -= STAMPS_PER_FREE_DRINK;
    }
}

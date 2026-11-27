package dailygrind.menu;

/** An amount of money in whole cents. Immutable, and equal to any Money with the same cents. */
public record Money(long cents) {
    private static final long CENTS_PER_DOLLAR = 100;

    public Money {
        if (cents < 0) {
            throw new IllegalArgumentException("Money cannot be negative: " + cents + " cents");
        }
    }

    public static Money ofCents(long cents) {
        return new Money(cents);
    }

    public Money plus(Money other) {
        return new Money(Math.addExact(cents, other.cents));
    }

    public Money times(int quantity) {
        if (quantity < 0) {
            throw new IllegalArgumentException("quantity must not be negative");
        }
        return new Money(Math.multiplyExact(cents, quantity));
    }

    @Override
    public String toString() {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}

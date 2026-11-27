package dailygrind.giftcards;

/** The same value object as a classic final class, for Java versions before records. */
public final class Money {
    private static final long CENTS_PER_DOLLAR = 100;

    private final long cents;

    private Money(long cents) {
        if (cents < 0) {
            throw new IllegalArgumentException("Money cannot be negative: " + cents + " cents");
        }
        this.cents = cents;
    }

    public static Money ofCents(long cents) {
        return new Money(cents);
    }

    public long cents() {
        return cents;
    }

    public Money plus(Money other) {
        return new Money(Math.addExact(cents, other.cents));
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof Money)) {
            return false;
        }
        return cents == ((Money) other).cents;
    }

    @Override
    public int hashCode() {
        return Long.hashCode(cents);
    }

    @Override
    public String toString() {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}

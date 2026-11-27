package dailygrind.giftcards;

import java.util.Currency;
import java.util.Objects;

/** An amount of money in whole cents of one currency. Immutable, and compared by value. */
public record Money(long cents, Currency currency) {
    private static final long CENTS_PER_DOLLAR = 100;

    public Money {
        Objects.requireNonNull(currency, "currency");
        if (cents < 0) {
            throw new IllegalArgumentException("Money cannot be negative: " + cents + " cents");
        }
    }

    public static Money of(long cents, String currencyCode) {
        return new Money(cents, Currency.getInstance(currencyCode));
    }

    public Money plus(Money other) {
        requireSameCurrency(other);
        return new Money(Math.addExact(cents, other.cents), currency);
    }

    public Money minus(Money other) {
        requireSameCurrency(other);
        return new Money(cents - other.cents, currency);
    }

    public boolean isLessThan(Money other) {
        requireSameCurrency(other);
        return cents < other.cents;
    }

    private void requireSameCurrency(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("Cannot mix " + currency + " with " + other.currency);
        }
    }

    @Override
    public String toString() {
        return String.format("%d.%02d %s", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR, currency);
    }
}

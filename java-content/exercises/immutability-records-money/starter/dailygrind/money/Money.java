package dailygrind.money;

import java.util.Locale;

/** An amount of money in one currency, such as 450 cents in USD. */
public class Money {
    private long cents;
    private String currency;

    public Money(long cents, String currency) {
        this.cents = cents;
        this.currency = currency;
    }

    public long cents() {
        return cents;
    }

    public String currency() {
        return currency;
    }

    public void setCents(long cents) {
        this.cents = cents;
    }

    /** Adds other to this amount and returns the total. */
    public Money plus(Money other) {
        cents += other.cents;
        return this;
    }

    @Override
    public String toString() {
        return String.format(Locale.ROOT, "%s %d.%02d", currency, cents / 100, cents % 100);
    }
}

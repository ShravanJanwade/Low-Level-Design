package dailygrind.menu;

/** An amount of money in whole cents. Use it everywhere a price is still a double. */
public record Money(long cents) {
    public static Money ofCents(long cents) {
        throw new UnsupportedOperationException("Return a Money holding this many cents");
    }

    public Money plus(Money other) {
        throw new UnsupportedOperationException("Return a new Money: this amount plus the other");
    }

    public Money times(int quantity) {
        throw new UnsupportedOperationException("Return a new Money: this amount times the quantity");
    }

    @Override
    public String toString() {
        throw new UnsupportedOperationException("Format as dollars and cents, such as $4.50");
    }
}

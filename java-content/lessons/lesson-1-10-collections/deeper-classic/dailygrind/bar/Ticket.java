package dailygrind.bar;

import java.util.Objects;

/** Ticket as a classic final class, for Java versions before records. */
public final class Ticket {
    private final int number;
    private final String drink;
    private final boolean rush;

    public Ticket(int number, String drink, boolean rush) {
        this.number = number;
        this.drink = Objects.requireNonNull(drink, "drink");
        this.rush = rush;
    }

    public int number() {
        return number;
    }

    public String drink() {
        return drink;
    }

    public boolean rush() {
        return rush;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof Ticket)) {
            return false;
        }
        Ticket that = (Ticket) other;
        return number == that.number && rush == that.rush && drink.equals(that.drink);
    }

    @Override
    public int hashCode() {
        return Objects.hash(number, drink, rush);
    }

    @Override
    public String toString() {
        return "#" + number + " " + drink + (rush ? " (rush)" : "");
    }
}

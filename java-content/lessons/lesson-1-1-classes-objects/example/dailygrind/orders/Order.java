package dailygrind.orders;

import java.util.Objects;

/** One drink order: its ticket number, the drink, and how many espresso shots go in. */
public final class Order {
    public static final int STANDARD_SHOTS = 1;
    private static final int MAX_SHOTS = 4;

    private final int ticket;
    private final String drink;
    private final int shots;

    public Order(int ticket, String drink, int shots) {
        if (ticket < 1) {
            throw new IllegalArgumentException("ticket must be 1 or more");
        }
        if (shots < 1 || shots > MAX_SHOTS) {
            throw new IllegalArgumentException("shots must be from 1 to " + MAX_SHOTS);
        }
        this.ticket = ticket;
        this.drink = Objects.requireNonNull(drink, "drink");
        this.shots = shots;
    }

    public Order(int ticket, String drink) {
        this(ticket, drink, STANDARD_SHOTS);
    }

    public int ticket() {
        return ticket;
    }

    public String drink() {
        return drink;
    }

    public String summary() {
        return "#" + ticket + " " + drink + " (" + shots + (shots == 1 ? " shot)" : " shots)");
    }
}

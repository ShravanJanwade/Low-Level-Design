package dailygrind.orders;

import java.util.Objects;

/** A drink order with the ticket number its till gave it. */
public class Order {
    private final int ticket;
    private final String drink;

    public Order(int ticket, String drink) {
        if (ticket < 1) {
            throw new IllegalArgumentException("ticket must be 1 or more");
        }
        this.ticket = ticket;
        this.drink = Objects.requireNonNull(drink, "drink");
    }

    public int ticket() {
        return ticket;
    }

    public String drink() {
        return drink;
    }
}

package dailygrind.orders;

import java.util.Objects;

/** One café's till. Each till numbers its own orders, starting from 1. */
public final class Till {
    private static final int FIRST_TICKET = 1;

    private final String cafe;
    private int nextTicket = FIRST_TICKET;

    public Till(String cafe) {
        this.cafe = Objects.requireNonNull(cafe, "cafe");
    }

    public Order take(String drink) {
        Order order = new Order(nextTicket, drink);
        nextTicket++;
        return order;
    }

    public Order take(String drink, int shots) {
        Order order = new Order(nextTicket, drink, shots);
        nextTicket++;
        return order;
    }

    public String cafe() {
        return cafe;
    }
}

package dailygrind.orders;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** A drink order. Ticket numbers come from shared counters, one per café name. */
public class Order {
    private static final Map<String, Integer> nextTicketByCafe = new HashMap<>();

    private final int ticket;
    private final String cafe;
    private final String drink;

    public Order(String cafe, String drink) {
        this.cafe = Objects.requireNonNull(cafe, "cafe");
        this.drink = Objects.requireNonNull(drink, "drink");
        this.ticket = nextTicketByCafe.merge(cafe, 1, Integer::sum);
    }

    public int ticket() {
        return ticket;
    }

    public String cafe() {
        return cafe;
    }

    public String drink() {
        return drink;
    }

    /** Starts every café's numbering again, for tests and for the start of each day. */
    static void resetTickets() {
        nextTicketByCafe.clear();
    }
}

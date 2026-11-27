package dailygrind.orders;

import java.util.Objects;

/** A drink order. Its ticket number comes from one counter shared by the whole program. */
public class Order {
    private static int nextTicket = 1;

    private final int ticket;
    private final String drink;

    public Order(String drink) {
        this.ticket = nextTicket++;
        this.drink = Objects.requireNonNull(drink, "drink");
    }

    public int ticket() {
        return ticket;
    }

    public String drink() {
        return drink;
    }

    /** Starts the numbering again, for tests and for the start of each day. */
    static void resetTickets() {
        nextTicket = 1;
    }
}

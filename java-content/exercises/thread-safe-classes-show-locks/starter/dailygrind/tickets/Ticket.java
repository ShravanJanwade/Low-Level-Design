package dailygrind.tickets;

import java.util.Objects;

/** A sold seat. A record, so it is immutable and safe to hand to the printer's thread. */
public record Ticket(String show, int seat, String customer) {
    public Ticket {
        Objects.requireNonNull(show, "show");
        Objects.requireNonNull(customer, "customer");
    }
}

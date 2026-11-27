package dailygrind.rail;

import java.util.ArrayDeque;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;

/** The order rail above the bar. It now grows, so callers get a list instead of its slots. */
public final class TicketRail {
    private final ArrayDeque<Ticket> tickets;

    public TicketRail(int capacity) {
        if (capacity <= 0) {
            throw new IllegalArgumentException("capacity must be positive");
        }
        this.tickets = new ArrayDeque<>(capacity);
    }

    public void add(Ticket ticket) {
        tickets.addLast(Objects.requireNonNull(ticket, "ticket"));
    }

    public Ticket takeNext() {
        if (tickets.isEmpty()) {
            throw new NoSuchElementException("the rail is empty");
        }
        return tickets.removeFirst();
    }

    public List<Ticket> tickets() {
        return List.copyOf(tickets);
    }
}

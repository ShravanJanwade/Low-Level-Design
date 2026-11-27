package dailygrind.rail;

import java.util.ArrayDeque;
import java.util.Collections;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

/** The order rail above the bar. It now grows; callers still just walk it, oldest ticket first. */
public final class TicketRail implements Iterable<Ticket> {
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

    @Override
    public Iterator<Ticket> iterator() {
        return Collections.unmodifiableCollection(tickets).iterator();
    }
}

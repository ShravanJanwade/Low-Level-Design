package dailygrind.rail;

import java.util.NoSuchElementException;
import java.util.Objects;

/** The order rail above the bar: a fixed ring of slots. It hands its insides to anyone who asks. */
public final class TicketRail {
    private final Ticket[] slots;
    private int head;
    private int count;

    public TicketRail(int capacity) {
        if (capacity <= 0) {
            throw new IllegalArgumentException("capacity must be positive");
        }
        this.slots = new Ticket[capacity];
    }

    public void add(Ticket ticket) {
        Objects.requireNonNull(ticket, "ticket");
        if (count == slots.length) {
            throw new IllegalStateException("the rail is full");
        }
        slots[(head + count) % slots.length] = ticket;
        count++;
    }

    public Ticket takeNext() {
        if (count == 0) {
            throw new NoSuchElementException("the rail is empty");
        }
        Ticket oldest = slots[head];
        slots[head] = null;
        head = (head + 1) % slots.length;
        count--;
        return oldest;
    }

    public Ticket[] slots() {
        return slots;
    }

    public int head() {
        return head;
    }

    public int count() {
        return count;
    }
}

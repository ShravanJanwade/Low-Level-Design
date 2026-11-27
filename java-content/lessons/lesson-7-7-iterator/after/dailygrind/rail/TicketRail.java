package dailygrind.rail;

import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

/** The order rail above the bar: a fixed ring of slots, walked oldest ticket first. */
public final class TicketRail implements Iterable<Ticket> {
    private final Ticket[] slots;
    private int head;
    private int count;
    private int changes; // bumped by every add and take, so iterators can fail fast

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
        changes++;
    }

    public Ticket takeNext() {
        if (count == 0) {
            throw new NoSuchElementException("the rail is empty");
        }
        Ticket oldest = slots[head];
        slots[head] = null;
        head = (head + 1) % slots.length;
        count--;
        changes++;
        return oldest;
    }

    @Override
    public Iterator<Ticket> iterator() {
        return new RailIterator();
    }

    /** The cursor: walks the ring from the oldest ticket, wrapping past the end of the array. */
    private final class RailIterator implements Iterator<Ticket> {
        private final int expectedChanges = changes;
        private int visited;

        @Override
        public boolean hasNext() {
            return visited < count;
        }

        @Override
        public Ticket next() {
            if (changes != expectedChanges) {
                throw new ConcurrentModificationException("the rail changed during iteration");
            }
            if (!hasNext()) {
                throw new NoSuchElementException("no more tickets");
            }
            Ticket ticket = slots[(head + visited) % slots.length];
            visited++;
            return ticket;
        }
    }
}

package dailygrind.bar;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.PriorityQueue;
import java.util.Queue;

/** Tickets waiting at the bar. Rush tickets come first; within each group, the lower number first. */
public final class BaristaQueue {
    static final Comparator<Ticket> NEXT_UP =
            Comparator.comparing(Ticket::rush).reversed().thenComparingInt(Ticket::number);

    private final Queue<Ticket> waiting = new PriorityQueue<>(NEXT_UP);

    public void add(Ticket ticket) {
        waiting.offer(Objects.requireNonNull(ticket, "ticket"));
    }

    public Optional<Ticket> next() {
        return Optional.ofNullable(waiting.poll());
    }

    public boolean cancel(int number) {
        return waiting.removeIf(ticket -> ticket.number() == number);
    }

    /** A PriorityQueue does not iterate in priority order, so the screen gets a sorted copy. */
    public List<Ticket> upNext(int count) {
        List<Ticket> sorted = new ArrayList<>(waiting);
        sorted.sort(NEXT_UP);
        return List.copyOf(sorted.subList(0, Math.min(count, sorted.size())));
    }

    public int size() {
        return waiting.size();
    }
}

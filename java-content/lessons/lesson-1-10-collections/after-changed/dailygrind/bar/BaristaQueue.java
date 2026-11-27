package dailygrind.bar;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.PriorityQueue;
import java.util.Queue;

/** Tickets waiting at the bar. Callers ask for what they need; the collection stays private. */
public class BaristaQueue {
    private static final Comparator<Ticket> NEXT_UP =
            Comparator.comparing(Ticket::rush).reversed().thenComparingInt(Ticket::number);

    private final Queue<Ticket> waiting = new PriorityQueue<>(NEXT_UP);

    public void add(Ticket ticket) {
        waiting.offer(ticket);
    }

    public Optional<Ticket> next() {
        return Optional.ofNullable(waiting.poll());
    }

    public List<Ticket> upNext(int count) {
        List<Ticket> sorted = new ArrayList<>(waiting);
        sorted.sort(NEXT_UP);
        return sorted.subList(0, Math.min(count, sorted.size()));
    }
}

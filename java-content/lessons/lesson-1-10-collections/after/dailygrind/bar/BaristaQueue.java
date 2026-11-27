package dailygrind.bar;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Optional;

/** Tickets waiting at the bar. Callers ask for what they need; the collection stays private. */
public class BaristaQueue {
    private final Deque<Ticket> waiting = new ArrayDeque<>();

    public void add(Ticket ticket) {
        waiting.offer(ticket);
    }

    public Optional<Ticket> next() {
        return Optional.ofNullable(waiting.poll());
    }

    public List<Ticket> upNext(int count) {
        List<Ticket> next = new ArrayList<>();
        for (Ticket ticket : waiting) {
            if (next.size() == count) {
                break;
            }
            next.add(ticket);
        }
        return next;
    }
}

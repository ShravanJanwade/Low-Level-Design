package dailygrind.bar;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Iterator;
import java.util.List;
import java.util.PriorityQueue;
import java.util.Queue;

/** The same queue in the classic style: an anonymous Comparator and an explicit Iterator. */
public final class BaristaQueue {
    private static final Comparator<Ticket> NEXT_UP =
            new Comparator<Ticket>() {
                @Override
                public int compare(Ticket a, Ticket b) {
                    if (a.rush() != b.rush()) {
                        return a.rush() ? -1 : 1;
                    }
                    return Integer.compare(a.number(), b.number());
                }
            };

    private final Queue<Ticket> waiting = new PriorityQueue<Ticket>(11, NEXT_UP);

    public void add(Ticket ticket) {
        waiting.offer(ticket);
    }

    public boolean cancel(int number) {
        Iterator<Ticket> it = waiting.iterator();
        while (it.hasNext()) {
            if (it.next().number() == number) {
                it.remove(); // removing through the iterator is safe
                return true;
            }
        }
        return false;
    }

    public List<Ticket> upNext(int count) {
        List<Ticket> sorted = new ArrayList<Ticket>(waiting);
        Collections.sort(sorted, NEXT_UP);
        return Collections.unmodifiableList(sorted.subList(0, Math.min(count, sorted.size())));
    }
}

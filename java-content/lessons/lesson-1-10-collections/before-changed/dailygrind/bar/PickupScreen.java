package dailygrind.bar;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Shows the next few tickets above the bar. */
public class PickupScreen {
    public List<Ticket> upNext(BaristaQueue queue, int count) {
        List<Ticket> all = new ArrayList<>(queue.tickets());
        all.sort(Comparator.comparing(Ticket::rush).reversed());
        return all.subList(0, Math.min(count, all.size()));
    }
}

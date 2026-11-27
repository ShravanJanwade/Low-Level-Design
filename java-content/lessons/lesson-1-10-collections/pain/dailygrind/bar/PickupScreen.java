package dailygrind.bar;

import java.util.List;

/** Shows the next few tickets above the bar. */
public class PickupScreen {
    public List<Ticket> upNext(BaristaQueue queue, int count) {
        List<Ticket> all = queue.tickets();
        return all.subList(0, Math.min(count, all.size()));
    }
}

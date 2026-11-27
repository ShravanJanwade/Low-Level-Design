package dailygrind.bar;

import java.util.List;

/** Shows the next few tickets above the bar. It never sees which collection the queue uses. */
public class PickupScreen {
    public List<Ticket> upNext(BaristaQueue queue, int count) {
        return queue.upNext(count);
    }
}

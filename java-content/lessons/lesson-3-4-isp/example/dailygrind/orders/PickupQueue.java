package dailygrind.orders;

import java.util.List;

/** The pickup screen's view of the orders: the drinks waiting to be collected. */
public interface PickupQueue {
    List<String> waiting();
}

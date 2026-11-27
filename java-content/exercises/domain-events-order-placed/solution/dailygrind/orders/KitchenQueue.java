package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The drinks waiting at the bar, oldest first. It hears about orders through the bus. */
public final class KitchenQueue {
    private final List<String> tickets = new ArrayList<>();

    public void onOrderPlaced(OrderPlaced event) {
        tickets.add(event.number() + " " + event.drink());
    }

    public List<String> tickets() {
        return List.copyOf(tickets);
    }
}

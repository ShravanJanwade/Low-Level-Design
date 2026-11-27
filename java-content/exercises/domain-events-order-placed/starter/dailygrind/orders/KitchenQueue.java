package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The drinks waiting at the bar, oldest first. */
public final class KitchenQueue {
    private final List<String> tickets = new ArrayList<>();

    public void add(String number, String drink) {
        tickets.add(number + " " + drink);
    }

    public List<String> tickets() {
        return List.copyOf(tickets);
    }
}

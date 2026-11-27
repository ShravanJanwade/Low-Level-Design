package dailygrind.pickup;

import java.util.ArrayList;
import java.util.List;

/** The orders waiting at the pickup counter. */
public class PickupQueue {
    private final List<String> priority = new ArrayList<>();
    private final List<String> regular = new ArrayList<>();

    public void add(String order, boolean isPriority) {
        if (isPriority) {
            priority.add(order);
        } else {
            regular.add(order);
        }
    }

    public String next() {
        if (!priority.isEmpty()) {
            return priority.remove(0);
        }
        return regular.isEmpty() ? null : regular.remove(0);
    }
}

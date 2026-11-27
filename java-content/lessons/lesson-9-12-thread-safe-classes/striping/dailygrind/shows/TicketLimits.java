package dailygrind.shows;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** At most four tickets per customer across all shows, guarded by sixteen striped locks. */
public final class TicketLimits {
    private static final int STRIPES = 16;
    private static final int MAX_TICKETS = 4;

    private final Object[] locks = new Object[STRIPES];
    // taken.get(i) is guarded by locks[i]
    private final List<Map<String, Integer>> taken = new ArrayList<>();

    public TicketLimits() {
        for (int i = 0; i < STRIPES; i++) {
            locks[i] = new Object();
            taken.add(new HashMap<>());
        }
    }

    /** Counts one more ticket for the customer; false once they already hold four. */
    public boolean tryTake(String customer) {
        int stripe = stripeOf(Objects.requireNonNull(customer, "customer"));
        synchronized (locks[stripe]) {
            Map<String, Integer> counts = taken.get(stripe);
            int already = counts.getOrDefault(customer, 0);
            if (already == MAX_TICKETS) {
                return false;
            }
            counts.put(customer, already + 1);
            return true;
        }
    }

    /** The same customer always lands on the same stripe, so one lock always guards their count. */
    private static int stripeOf(String customer) {
        return Math.floorMod(customer.hashCode(), STRIPES);
    }
}

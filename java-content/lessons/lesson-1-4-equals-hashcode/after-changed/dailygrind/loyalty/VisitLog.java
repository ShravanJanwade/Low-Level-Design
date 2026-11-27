package dailygrind.loyalty;

import java.util.HashSet;
import java.util.Set;

/** Records who visited today. */
public class VisitLog {
    private final Set<CustomerId> visitors = new HashSet<>();

    public void recordVisit(CustomerId customer) {
        visitors.add(customer);
    }

    public int visitorCount() {
        return visitors.size();
    }
}

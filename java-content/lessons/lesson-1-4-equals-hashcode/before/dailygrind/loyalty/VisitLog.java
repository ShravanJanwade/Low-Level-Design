package dailygrind.loyalty;

import java.util.HashSet;
import java.util.Set;

/** Records who visited today, keyed by the id's text because CustomerId has no equals. */
public class VisitLog {
    private final Set<String> visitors = new HashSet<>();

    public void recordVisit(CustomerId customer) {
        visitors.add(customer.value());
    }

    public int visitorCount() {
        return visitors.size();
    }
}

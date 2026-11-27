package dailygrind.loyalty;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Records who visited today, keyed by the id's text because CustomerId has no equals. */
public class VisitLog {
    private final Set<String> visitors = new HashSet<>();

    public void recordVisit(CustomerId customer) {
        visitors.add(key(customer));
    }

    public int visitorCount() {
        return visitors.size();
    }

    private static String key(CustomerId customer) {
        return customer.value().trim().toUpperCase(Locale.ROOT);
    }
}

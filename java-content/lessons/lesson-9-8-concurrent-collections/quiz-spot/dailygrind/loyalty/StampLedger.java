package dailygrind.loyalty;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Loyalty stamps for every customer, shared by all the tills. */
public final class StampLedger {
    private final Map<String, Integer> stamps = new ConcurrentHashMap<>();
    private final List<String> stampedToday = Collections.synchronizedList(new ArrayList<>());

    /** Opens a card for a new customer; does nothing if the card already exists. */
    public void open(String name) {
        stamps.putIfAbsent(name, 0);
    }

    /** Adds one stamp to a customer's card. */
    public void stamp(String name) {
        stamps.put(name, stamps.getOrDefault(name, 0) + 1);
        stampedToday.add(name);
    }

    /** Every name stamped today, one per line, for the closing report. */
    public String report() {
        StringBuilder names = new StringBuilder();
        for (String name : stampedToday) {
            names.append(name).append('\n');
        }
        return names.toString();
    }

    /** How many stamps a customer has. */
    public int stampsFor(String name) {
        return stamps.getOrDefault(name, 0);
    }
}

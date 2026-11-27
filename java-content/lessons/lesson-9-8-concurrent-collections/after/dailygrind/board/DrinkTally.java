package dailygrind.board;

import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

/** Counts today's orders per drink. Every compound job on the map happens in here. */
public final class DrinkTally {
    private final Map<String, Integer> counts = new HashMap<>(); // guarded by this

    /** Counts one more order of the drink and returns the new count. */
    public synchronized int record(String drink) {
        int now = counts.getOrDefault(drink, 0) + 1;
        counts.put(drink, now);
        return now;
    }

    /** Every count, sorted by drink. */
    public synchronized Map<String, Integer> snapshot() {
        return new TreeMap<>(counts);
    }
}

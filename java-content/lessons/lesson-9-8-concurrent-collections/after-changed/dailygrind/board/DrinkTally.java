package dailygrind.board;

import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;

/** Counts today's orders per drink. Every compound job on the map happens in here. */
public final class DrinkTally {
    private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();

    /** Counts one more order of the drink and returns the new count. */
    public int record(String drink) {
        return counts.merge(drink, 1, Integer::sum);
    }

    /** Every count, sorted by drink. */
    public Map<String, Integer> snapshot() {
        return new TreeMap<>(counts);
    }
}
